<?php

class PromoBanner extends BaseModel
{
    public function active(): ?array
    {
        try {
            $stmt = $this->db->query(
                "SELECT * FROM promo_banners
                 WHERE is_active = 1
                   AND (starts_at IS NULL OR starts_at <= NOW())
                   AND (ends_at IS NULL OR ends_at >= NOW())
                 ORDER BY sort_order ASC, created_at DESC
                 LIMIT 1"
            );
        } catch (PDOException) {
            return null;
        }

        return $stmt->fetch() ?: null;
    }

    public function all(): array
    {
        try {
            return $this->db->query('SELECT * FROM promo_banners ORDER BY is_active DESC, sort_order ASC, created_at DESC')->fetchAll();
        } catch (PDOException) {
            return [];
        }
    }

    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO promo_banners (title, subtitle, cta_label, cta_url, background_color, text_color, is_active, sort_order, starts_at, ends_at)
             VALUES (:title, :subtitle, :cta_label, :cta_url, :background_color, :text_color, :is_active, :sort_order, :starts_at, :ends_at)'
        );
        $stmt->execute($this->payload($data));

        return ['id' => (int) $this->db->lastInsertId()];
    }

    public function update(int $id, array $data): void
    {
        $payload = $this->payload($data);
        $payload[':id'] = $id;

        $stmt = $this->db->prepare(
            'UPDATE promo_banners SET title = :title, subtitle = :subtitle, cta_label = :cta_label, cta_url = :cta_url,
             background_color = :background_color, text_color = :text_color, is_active = :is_active, sort_order = :sort_order,
             starts_at = :starts_at, ends_at = :ends_at WHERE id = :id'
        );
        $stmt->execute($payload);
    }

    public function delete(int $id): void
    {
        $stmt = $this->db->prepare('DELETE FROM promo_banners WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }

    private function payload(array $data): array
    {
        if (empty($data['title'])) {
            Response::error('Promo title is required.', 422);
        }

        return [
            ':title' => trim($data['title']),
            ':subtitle' => $data['subtitle'] ?? null,
            ':cta_label' => $data['cta_label'] ?? null,
            ':cta_url' => $data['cta_url'] ?? null,
            ':background_color' => $data['background_color'] ?? '#f57c00',
            ':text_color' => $data['text_color'] ?? '#ffffff',
            ':is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
            ':sort_order' => (int) ($data['sort_order'] ?? 0),
            ':starts_at' => $this->dateValue($data['starts_at'] ?? null),
            ':ends_at' => $this->dateValue($data['ends_at'] ?? null),
        ];
    }

    private function dateValue(?string $value): ?string
    {
        if (!$value) {
            return null;
        }

        return str_replace('T', ' ', $value);
    }
}
