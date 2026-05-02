<?php

class ProductController
{
    public function index(): void
    {
        $filters = [
            'q' => Request::query('q'),
            'category' => Request::query('category'),
            'min_price' => Request::query('min_price'),
            'max_price' => Request::query('max_price'),
            'rating' => Request::query('rating'),
            'page' => Request::query('page', 1),
            'limit' => Request::query('limit', 12),
        ];
        Response::success((new Product())->paginate($filters));
    }

    public function show(string $slug): void
    {
        $product = (new Product())->findBySlug($slug);
        if (!$product) {
            Response::error('Product not found.', 404);
        }
        Response::success(['product' => $product]);
    }

    public function create(): void
    {
        Auth::user(true, 'admin');
        $data = Request::json();
        Response::success((new Product())->create($data), 201);
    }

    public function update(int $id): void
    {
        Auth::user(true, 'admin');
        (new Product())->update($id, Request::json());
        Response::success(['message' => 'Product updated.']);
    }

    public function delete(int $id): void
    {
        Auth::user(true, 'admin');
        (new Product())->delete($id);
        Response::success(['message' => 'Product deleted.']);
    }
}
