<?php

class Category extends BaseModel
{
    public function all(): array
    {
        $sql = 'SELECT c.*, COUNT(p.id) AS product_count
                FROM categories c
                LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
                WHERE c.is_active = 1
                GROUP BY c.id
                ORDER BY c.name';
        $categories = $this->db->query($sql)->fetchAll();

        $stmt = $this->db->query('SELECT * FROM subcategories WHERE is_active = 1 ORDER BY name');
        $subcategories = $stmt->fetchAll();
        foreach ($categories as &$category) {
            $category['subcategories'] = array_values(array_filter($subcategories, fn($sub) => (int) $sub['category_id'] === (int) $category['id']));
        }

        return $categories;
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare('INSERT INTO categories (name, slug, description, image_url) VALUES (:name, :slug, :description, :image_url)');
        $stmt->execute([
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?? null,
            ':image_url' => $data['image_url'] ?? null,
        ]);
        return ['id' => (int) $this->db->lastInsertId()];
    }

    public function update(int $id, array $data): void
    {
        $stmt = $this->db->prepare(
            'UPDATE categories SET name = :name, slug = :slug, description = :description, image_url = :image_url WHERE id = :id'
        );
        $stmt->execute([
            ':id' => $id,
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?? null,
            ':image_url' => $data['image_url'] ?? null,
        ]);
    }

    public function createSubcategory(array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO subcategories (category_id, name, slug, description)
             VALUES (:category_id, :name, :slug, :description)'
        );
        $stmt->execute([
            ':category_id' => (int) $data['category_id'],
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?? null,
        ]);

        return ['id' => (int) $this->db->lastInsertId()];
    }

    public function updateSubcategory(int $id, array $data): void
    {
        $stmt = $this->db->prepare(
            'UPDATE subcategories SET category_id = :category_id, name = :name, slug = :slug, description = :description WHERE id = :id'
        );
        $stmt->execute([
            ':id' => $id,
            ':category_id' => (int) $data['category_id'],
            ':name' => $data['name'],
            ':slug' => $data['slug'],
            ':description' => $data['description'] ?? null,
        ]);
    }

    public function delete(int $id): void
    {
        $stmt = $this->db->prepare('UPDATE categories SET is_active = 0 WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }

    public function deleteSubcategory(int $id): void
    {
        $stmt = $this->db->prepare('UPDATE subcategories SET is_active = 0 WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }
}
