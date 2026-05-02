<?php

$router->get('/health', fn() => Response::success(['status' => 'ok', 'service' => 'AFRO VILLAGE MARKET API']));

$router->post('/auth/register', [AuthController::class, 'register']);
$router->post('/auth/login', [AuthController::class, 'login']);
$router->post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
$router->post('/auth/reset-password', [AuthController::class, 'resetPassword']);
$router->post('/admin/login', [AuthController::class, 'adminLogin']);
$router->get('/auth/me', [AuthController::class, 'me']);
$router->put('/auth/me', [AuthController::class, 'updateMe']);

$router->get('/categories', [CategoryController::class, 'index']);
$router->post('/admin/categories', [CategoryController::class, 'create']);
$router->put('/admin/categories/{id}', [CategoryController::class, 'update']);
$router->delete('/admin/categories/{id}', [CategoryController::class, 'delete']);
$router->post('/admin/subcategories', [CategoryController::class, 'createSubcategory']);
$router->put('/admin/subcategories/{id}', [CategoryController::class, 'updateSubcategory']);
$router->delete('/admin/subcategories/{id}', [CategoryController::class, 'deleteSubcategory']);
$router->post('/admin/uploads/images', [UploadController::class, 'images']);

$router->get('/promos/active', [PromoBannerController::class, 'active']);
$router->get('/admin/promos', [PromoBannerController::class, 'adminIndex']);
$router->post('/admin/promos', [PromoBannerController::class, 'create']);
$router->put('/admin/promos/{id}', [PromoBannerController::class, 'update']);
$router->delete('/admin/promos/{id}', [PromoBannerController::class, 'delete']);

$router->get('/products', [ProductController::class, 'index']);
$router->get('/products/{slug}', [ProductController::class, 'show']);
$router->post('/admin/products', [ProductController::class, 'create']);
$router->put('/admin/products/{id}', [ProductController::class, 'update']);
$router->delete('/admin/products/{id}', [ProductController::class, 'delete']);

$router->post('/orders', [OrderController::class, 'create']);
$router->get('/orders', [OrderController::class, 'mine']);
$router->get('/orders/{id}', [OrderController::class, 'show']);
$router->get('/admin/orders', [OrderController::class, 'adminIndex']);
$router->get('/admin/shipments', [OrderController::class, 'shipments']);
$router->put('/admin/orders/{id}/status', [OrderController::class, 'updateStatus']);
$router->put('/admin/orders/{id}/shipments', [OrderController::class, 'updateShipmentBulk']);
$router->put('/admin/order-items/{id}/shipment', [OrderController::class, 'updateShipmentItem']);
$router->get('/admin/stats', [OrderController::class, 'stats']);
$router->get('/admin/users', [AdminController::class, 'users']);
$router->post('/admin/users', [AdminController::class, 'createUser']);
$router->put('/admin/users/{id}', [AdminController::class, 'updateUser']);
$router->delete('/admin/users/{id}', [AdminController::class, 'deleteUser']);
$router->get('/admin/settings', [SystemSettingController::class, 'index']);
$router->put('/admin/settings', [SystemSettingController::class, 'update']);

$router->post('/payments/initialize', [PaymentController::class, 'initialize']);
$router->get('/payments/verify', [PaymentController::class, 'verify']);
$router->post('/payments/verify', [PaymentController::class, 'verify']);
$router->get('/admin/payments', [PaymentController::class, 'adminIndex']);
