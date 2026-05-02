<?php

class AuthController
{
    public function register(): void
    {
        $data = Request::json();
        foreach (['first_name', 'last_name', 'email', 'password'] as $field) {
            if (empty($data[$field])) {
                Response::error("$field is required.", 422);
            }
        }
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('A valid email address is required.', 422);
        }

        $model = new User();
        if ($model->findByEmail($data['email'])) {
            Response::error('Email already exists.', 409);
        }

        $user = $model->create($data);
        Response::success(['user' => $user, 'token' => $this->token($user['id'], 'customer', $user['email'])], 201);
    }

    public function login(): void
    {
        $data = Request::json();
        $model = new User();
        $user = $model->findByEmail($data['email'] ?? '');
        if (!$user || !password_verify($data['password'] ?? '', $user['password_hash'])) {
            Response::error('Invalid login credentials.', 401);
        }

        unset($user['password_hash']);
        Response::success(['user' => $user, 'token' => $this->token($user['id'], 'customer', $user['email'])]);
    }

    public function adminLogin(): void
    {
        $data = Request::json();
        $model = new Admin();
        $admin = $model->findByEmail($data['email'] ?? '');
        if (!$admin || !password_verify($data['password'] ?? '', $admin['password_hash'])) {
            Response::error('Invalid admin credentials.', 401);
        }

        unset($admin['password_hash']);
        Response::success(['admin' => $admin, 'token' => $this->token($admin['id'], 'admin', $admin['email'], $admin['role'])]);
    }

    public function me(): void
    {
        $auth = Auth::user();
        if (($auth['role'] ?? null) === 'admin') {
            Response::success(['user' => $auth]);
        }
        $user = (new User())->find((int) $auth['sub']);
        Response::success(['user' => $user]);
    }

    public function updateMe(): void
    {
        $auth = Auth::user();
        if (($auth['role'] ?? null) === 'admin') {
            Response::error('Admin profile cannot be updated here.', 403);
        }

        $model = new User();
        $current = $model->find((int) $auth['sub']);
        if (!$current) {
            Response::error('User not found.', 404);
        }

        $data = array_merge($current, Request::json());
        foreach (['first_name', 'last_name', 'email'] as $field) {
            if (empty($data[$field])) {
                Response::error("$field is required.", 422);
            }
        }
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('A valid email address is required.', 422);
        }

        $existing = $model->findByEmail($data['email']);
        if ($existing && (int) $existing['id'] !== (int) $current['id']) {
            Response::error('Email already exists.', 409);
        }

        $model->update((int) $current['id'], $data);
        Response::success(['user' => $model->find((int) $current['id']), 'message' => 'Profile updated.']);
    }

    public function forgotPassword(): void
    {
        $data = Request::json();
        if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('A valid email address is required.', 422);
        }

        $reset = (new User())->createPasswordReset($data['email']);
        if ($reset) {
            $config = require __DIR__ . '/../config/config.php';
            $name = trim($reset['user']['first_name'] . ' ' . $reset['user']['last_name']);
            $link = $config['frontend_url'] . '/reset-password?token=' . urlencode($reset['token']);

            try {
                MailService::passwordReset($reset['user']['email'], $name, $link);
            } catch (Throwable $e) {
                Response::error('Reset link was created, but email delivery failed.', 502, ['mail' => $e->getMessage()]);
            }
        }

        Response::success(['message' => 'If the email exists, a reset link has been sent.']);
    }

    public function resetPassword(): void
    {
        $data = Request::json();
        if (empty($data['token']) || empty($data['password']) || strlen($data['password']) < 8) {
            Response::error('A valid token and password of at least 8 characters are required.', 422);
        }

        if (!(new User())->resetPassword($data['token'], $data['password'])) {
            Response::error('Invalid or expired reset link.', 422);
        }

        Response::success(['message' => 'Password reset successful.']);
    }

    private function token(int $id, string $role, string $email, ?string $adminRole = null): string
    {
        $config = require __DIR__ . '/../config/config.php';
        $payload = ['sub' => $id, 'role' => $role, 'email' => $email];
        if ($adminRole) {
            $payload['admin_role'] = $adminRole;
        }
        return JWT::encode($payload, $config['jwt_secret']);
    }
}
