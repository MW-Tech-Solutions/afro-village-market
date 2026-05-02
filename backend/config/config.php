<?php

require_once __DIR__ . '/Env.php';

Env::load(__DIR__ . '/../.env');

return [
    'app_name' => Env::get('APP_NAME'),
    'app_url' => Env::get('APP_URL'),
    'frontend_url' => Env::get('FRONTEND_URL'),
    'frontend_origins' => array_map('trim', explode(',', Env::get('FRONTEND_ORIGINS'))),
    'jwt_secret' => Env::get('JWT_SECRET'),
    'db' => [
        'host' => Env::get('DB_HOST'),
        'name' => Env::get('DB_NAME'),
        'user' => Env::get('DB_USER'),
        'pass' => Env::get('DB_PASS'),
        'charset' => Env::get('DB_CHARSET'),
    ],
    'paystack' => [
        'secret_key' => Env::get('PAYSTACK_SECRET_KEY'),
        'public_key' => Env::get('PAYSTACK_PUBLIC_KEY'),
    ],
    'mail' => [
        'mailer' => Env::get('MAIL_MAILER'),
        'host' => Env::get('MAIL_HOST'),
        'port' => (int) Env::get('MAIL_PORT'),
        'username' => Env::get('MAIL_USERNAME'),
        'password' => Env::get('MAIL_PASSWORD'),
        'encryption' => Env::get('MAIL_ENCRYPTION'),
        'from_address' => Env::get('MAIL_FROM_ADDRESS'),
        'from_name' => Env::get('MAIL_FROM_NAME'),
    ],
];
