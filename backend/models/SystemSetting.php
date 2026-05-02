<?php

class SystemSetting extends BaseModel
{
    public function all(): array
    {
        try {
            $rows = $this->db->query('SELECT setting_key, setting_value FROM system_settings ORDER BY setting_key')->fetchAll();
        } catch (PDOException) {
            return [];
        }

        $settings = [];
        foreach ($rows as $row) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }

        return $settings;
    }

    public function saveMany(array $settings): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO system_settings (setting_key, setting_value)
             VALUES (:setting_key, :setting_value)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        );

        foreach ($settings as $key => $value) {
            $stmt->execute([
                ':setting_key' => $key,
                ':setting_value' => is_scalar($value) ? (string) $value : json_encode($value),
            ]);
        }
    }
}
