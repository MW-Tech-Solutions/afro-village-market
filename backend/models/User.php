<?php

class User extends BaseModel
{
    public function create(array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO users (first_name, last_name, email, phone, password_hash)
             VALUES (:first_name, :last_name, :email, :phone, :password_hash)'
        );
        $stmt->execute([
            ':first_name' => trim($data['first_name']),
            ':last_name' => trim($data['last_name']),
            ':email' => strtolower(trim($data['email'])),
            ':phone' => $data['phone'] ?? null,
            ':password_hash' => password_hash($data['password'], PASSWORD_BCRYPT),
        ]);

        return $this->find((int) $this->db->lastInsertId());
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => strtolower(trim($email))]);
        return $stmt->fetch() ?: null;
    }

    public function find(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT id, first_name, last_name, email, phone, role, address_line, city, state, country, created_at FROM users WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public function all(): array
    {
        return $this->db->query('SELECT id, first_name, last_name, email, phone, created_at FROM users ORDER BY created_at DESC')->fetchAll();
    }

    public function update(int $id, array $data): void
    {
        $fields = [
            'first_name = :first_name',
            'last_name = :last_name',
            'email = :email',
            'phone = :phone',
            'address_line = :address_line',
            'city = :city',
            'state = :state',
            'country = :country',
        ];
        $params = [
            ':id' => $id,
            ':first_name' => trim($data['first_name']),
            ':last_name' => trim($data['last_name']),
            ':email' => strtolower(trim($data['email'])),
            ':phone' => $data['phone'] ?? null,
            ':address_line' => $data['address_line'] ?? null,
            ':city' => $data['city'] ?? null,
            ':state' => $data['state'] ?? null,
            ':country' => $data['country'] ?? 'Nigeria',
        ];

        if (!empty($data['password'])) {
            $fields[] = 'password_hash = :password_hash';
            $params[':password_hash'] = password_hash($data['password'], PASSWORD_BCRYPT);
        }

        $stmt = $this->db->prepare('UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = :id');
        $stmt->execute($params);
    }

    public function delete(int $id): void
    {
        $stmt = $this->db->prepare('DELETE FROM users WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }

    public function createPasswordReset(string $email): ?array
    {
        $user = $this->findByEmail($email);
        if (!$user) {
            return null;
        }

        $token = bin2hex(random_bytes(32));
        $stmt = $this->db->prepare(
            'INSERT INTO password_resets (user_id, email, token_hash, expires_at)
             VALUES (:user_id, :email, :token_hash, DATE_ADD(NOW(), INTERVAL 60 MINUTE))'
        );
        $stmt->execute([
            ':user_id' => $user['id'],
            ':email' => $user['email'],
            ':token_hash' => hash('sha256', $token),
        ]);

        return ['user' => $user, 'token' => $token];
    }

    public function resetPassword(string $token, string $password): bool
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM password_resets
             WHERE token_hash = :token_hash AND used_at IS NULL AND expires_at > NOW()
             ORDER BY created_at DESC LIMIT 1'
        );
        $stmt->execute([':token_hash' => hash('sha256', $token)]);
        $reset = $stmt->fetch();

        if (!$reset) {
            return false;
        }

        $this->db->beginTransaction();
        try {
            $passwordStmt = $this->db->prepare('UPDATE users SET password_hash = :password_hash WHERE id = :id');
            $passwordStmt->execute([
                ':password_hash' => password_hash($password, PASSWORD_BCRYPT),
                ':id' => $reset['user_id'],
            ]);

            $usedStmt = $this->db->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = :id');
            $usedStmt->execute([':id' => $reset['id']]);

            $this->db->commit();
            return true;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
