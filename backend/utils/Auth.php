<?php

class Auth
{
    public static function user(bool $required = true, ?string $role = null): ?array
    {
        $config = require __DIR__ . '/../config/config.php';
        $token = Request::bearerToken();

        if (!$token) {
            if ($required) {
                Response::error('Authentication required.', 401);
            }
            return null;
        }

        $payload = JWT::decode($token, $config['jwt_secret']);
        if (!$payload) {
            Response::error('Invalid or expired token.', 401);
        }

        if ($role && ($payload['role'] ?? null) !== $role) {
            Response::error('You are not allowed to access this resource.', 403);
        }

        return $payload;
    }

    public static function admin(array $allowedRoles = []): array
    {
        $payload = self::user(true, 'admin');
        $adminRole = $payload['admin_role'] ?? null;

        if (!$adminRole && !empty($payload['sub'])) {
            $admin = (new Admin())->find((int) $payload['sub']);
            $adminRole = $admin['role'] ?? null;
        }

        if ($allowedRoles && !in_array($adminRole, $allowedRoles, true)) {
            Response::error('You are not allowed to access this resource.', 403);
        }

        $payload['admin_role'] = $adminRole;
        return $payload;
    }
}
