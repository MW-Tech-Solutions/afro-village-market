<?php

class Product extends BaseModel
{
    public function paginate(array $filters): array
    {
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = min(48, max(6, (int) ($filters['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;
        [$where, $params] = $this->where($filters);

        $countStmt = $this->db->prepare(
            "SELECT COUNT(*)
             FROM products p
             JOIN categories c ON c.id = p.category_id
             LEFT JOIN subcategories s ON s.id = p.subcategory_id
             $where"
        );
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $sql = "SELECT p.*, c.name AS category_name, s.name AS subcategory_name,
                  (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) AS image_url
                FROM products p
                JOIN categories c ON c.id = p.category_id
                LEFT JOIN subcategories s ON s.id = p.subcategory_id
                $where
                ORDER BY p.is_featured DESC, p.created_at DESC
                LIMIT :limit OFFSET :offset";
        $stmt = $this->db->prepare($sql);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'items' => array_map([$this, 'format'], $stmt->fetchAll()),
            'meta' => ['page' => $page, 'limit' => $limit, 'total' => $total, 'pages' => (int) ceil($total / $limit)],
        ];
    }

    public function findBySlug(string $slug): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT p.*, c.name AS category_name, s.name AS subcategory_name
             FROM products p
             JOIN categories c ON c.id = p.category_id
             LEFT JOIN subcategories s ON s.id = p.subcategory_id
             WHERE p.slug = :slug AND p.is_active = 1 LIMIT 1'
        );
        $stmt->execute([':slug' => $slug]);
        $product = $stmt->fetch();
        if (!$product) {
            return null;
        }

        $imageStmt = $this->db->prepare('SELECT image_url, alt_text FROM product_images WHERE product_id = :id ORDER BY sort_order');
        $imageStmt->execute([':id' => $product['id']]);
        $product['images'] = $imageStmt->fetchAll();
        return $this->format($product);
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO products (category_id, subcategory_id, name, slug, sku, description, price, compare_at_price, stock, variations, is_featured)
             VALUES (:category_id, :subcategory_id, :name, :slug, :sku, :description, :price, :compare_at_price, :stock, :variations, :is_featured)'
        );
        $stmt->execute([
            ':category_id' => (int) $data['category_id'],
            ':subcategory_id' => !empty($data['subcategory_id']) ? (int) $data['subcategory_id'] : null,
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':sku' => $data['sku'],
            ':description' => $data['description'],
            ':price' => (float) $data['price'],
            ':compare_at_price' => !empty($data['compare_at_price']) ? (float) $data['compare_at_price'] : null,
            ':stock' => (int) ($data['stock'] ?? 0),
            ':variations' => isset($data['variations']) ? json_encode($data['variations']) : null,
            ':is_featured' => !empty($data['is_featured']) ? 1 : 0,
        ]);
        $id = (int) $this->db->lastInsertId();

        foreach (($data['images'] ?? ['/images/afromarket.jpeg']) as $index => $imageUrl) {
            $imageStmt = $this->db->prepare('INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (:product_id, :image_url, :alt_text, :sort_order)');
            $imageStmt->execute([':product_id' => $id, ':image_url' => $imageUrl, ':alt_text' => $data['name'], ':sort_order' => $index]);
        }

        return ['id' => $id];
    }

    public function update(int $id, array $data): void
    {
        $this->db->beginTransaction();
        try {
        $stmt = $this->db->prepare(
            'UPDATE products SET category_id = :category_id, subcategory_id = :subcategory_id, name = :name, slug = :slug, sku = :sku,
             description = :description, price = :price, compare_at_price = :compare_at_price, stock = :stock, is_featured = :is_featured WHERE id = :id'
        );
        $stmt->execute([
            ':id' => $id,
            ':category_id' => (int) $data['category_id'],
            ':subcategory_id' => !empty($data['subcategory_id']) ? (int) $data['subcategory_id'] : null,
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':sku' => $data['sku'],
            ':description' => $data['description'],
            ':price' => (float) $data['price'],
            ':compare_at_price' => !empty($data['compare_at_price']) ? (float) $data['compare_at_price'] : null,
            ':stock' => (int) ($data['stock'] ?? 0),
            ':is_featured' => !empty($data['is_featured']) ? 1 : 0,
        ]);

        if (isset($data['images']) && is_array($data['images'])) {
            $delete = $this->db->prepare('DELETE FROM product_images WHERE product_id = :product_id');
            $delete->execute([':product_id' => $id]);

            foreach ($data['images'] as $index => $imageUrl) {
                if (!$imageUrl) {
                    continue;
                }
                $imageStmt = $this->db->prepare('INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (:product_id, :image_url, :alt_text, :sort_order)');
                $imageStmt->execute([':product_id' => $id, ':image_url' => $imageUrl, ':alt_text' => $data['name'], ':sort_order' => $index]);
            }
        }

        $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function delete(int $id): void
    {
        $stmt = $this->db->prepare('UPDATE products SET is_active = 0 WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }

    private function where(array $filters): array
    {
        $where = ['p.is_active = 1'];
        $params = [];

        if (!empty($filters['q'])) {
            $where[] = '(p.name LIKE :q OR p.description LIKE :q)';
            $params[':q'] = '%' . $filters['q'] . '%';
        }
        if (!empty($filters['category'])) {
            $where[] = '(c.slug = :category_slug OR c.name = :category_name OR c.id = :category_id)';
            $params[':category_slug'] = $filters['category'];
            $params[':category_name'] = $filters['category'];
            $params[':category_id'] = (int) $filters['category'];
        }
        if (!empty($filters['min_price'])) {
            $where[] = 'p.price >= :min_price';
            $params[':min_price'] = (float) $filters['min_price'];
        }
        if (!empty($filters['max_price'])) {
            $where[] = 'p.price <= :max_price';
            $params[':max_price'] = (float) $filters['max_price'];
        }
        if (!empty($filters['rating'])) {
            $where[] = 'p.rating >= :rating';
            $params[':rating'] = (float) $filters['rating'];
        }

        return ['WHERE ' . implode(' AND ', $where), $params];
    }

    private function format(array $product): array
    {
        if (isset($product['variations']) && is_string($product['variations'])) {
            $product['variations'] = json_decode($product['variations'], true);
        }
        $product['price'] = (float) $product['price'];
        $product['compare_at_price'] = isset($product['compare_at_price']) ? (float) $product['compare_at_price'] : null;
        $product['rating'] = (float) $product['rating'];
        return $product;
    }
}
