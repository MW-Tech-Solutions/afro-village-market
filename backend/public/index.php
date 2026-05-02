<?php

require __DIR__ . '/../config/Database.php';
require __DIR__ . '/../utils/Response.php';
require __DIR__ . '/../utils/Request.php';
require __DIR__ . '/../utils/JWT.php';
require __DIR__ . '/../utils/Auth.php';
require __DIR__ . '/../utils/Mailer.php';
require __DIR__ . '/../utils/MailService.php';
require __DIR__ . '/../models/BaseModel.php';
require __DIR__ . '/../models/User.php';
require __DIR__ . '/../models/Admin.php';
require __DIR__ . '/../models/Category.php';
require __DIR__ . '/../models/Product.php';
require __DIR__ . '/../models/Order.php';
require __DIR__ . '/../models/Payment.php';
require __DIR__ . '/../models/PromoBanner.php';
require __DIR__ . '/../models/SystemSetting.php';
require __DIR__ . '/../controllers/AuthController.php';
require __DIR__ . '/../controllers/ProductController.php';
require __DIR__ . '/../controllers/CategoryController.php';
require __DIR__ . '/../controllers/OrderController.php';
require __DIR__ . '/../controllers/PaymentController.php';
require __DIR__ . '/../controllers/AdminController.php';
require __DIR__ . '/../controllers/PromoBannerController.php';
require __DIR__ . '/../controllers/SystemSettingController.php';
require __DIR__ . '/../controllers/UploadController.php';

$config = require __DIR__ . '/../config/config.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = $config['frontend_origins'] ?? [$config['frontend_url']];
if ($origin && in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
} else {
    header('Access-Control-Allow-Origin: ' . $config['frontend_url']);
}
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

set_exception_handler(function (Throwable $e) {
    Response::error('Server error.', 500, ['detail' => $e->getMessage()]);
});

class Router
{
    private array $routes = [];

    public function get(string $path, callable|array $handler): void
    {
        $this->add('GET', $path, $handler);
    }

    public function post(string $path, callable|array $handler): void
    {
        $this->add('POST', $path, $handler);
    }

    public function put(string $path, callable|array $handler): void
    {
        $this->add('PUT', $path, $handler);
    }

    public function delete(string $path, callable|array $handler): void
    {
        $this->add('DELETE', $path, $handler);
    }

    public function dispatch(string $method, string $uri): void
    {
        $path = '/' . trim(parse_url($uri, PHP_URL_PATH), '/');
        $path = preg_replace('#^/afrovillage_market/backend/public#', '', $path);
        $path = preg_replace('#^/afrovillage_market/backend#', '', $path);
        $path = preg_replace('#^/api#', '', $path);
        $path = $path === '' ? '/' : $path;

        foreach ($this->routes[$method] ?? [] as $route) {
            if (preg_match($route['pattern'], $path, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
                $handler = $route['handler'];
                if (is_array($handler)) {
                    [$class, $action] = $handler;
                    (new $class())->$action(...array_values($params));
                    return;
                }
                $handler(...array_values($params));
                return;
            }
        }

        Response::error('Route not found.', 404);
    }

    private function add(string $method, string $path, callable|array $handler): void
    {
        $pattern = preg_replace('#\{([a-zA-Z_]+)\}#', '(?P<$1>[^/]+)', $path);
        $this->routes[$method][] = ['pattern' => '#^' . $pattern . '$#', 'handler' => $handler];
    }
}

$router = new Router();
require __DIR__ . '/../routes/api.php';
$router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
