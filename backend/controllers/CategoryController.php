<?php

class CategoryController
{
    public function index(): void
    {
        Response::success(['categories' => (new Category())->all()]);
    }

    public function create(): void
    {
        Auth::user(true, 'admin');
        Response::success((new Category())->create(Request::json()), 201);
    }

    public function update(int $id): void
    {
        Auth::user(true, 'admin');
        (new Category())->update($id, Request::json());
        Response::success(['message' => 'Category updated.']);
    }

    public function createSubcategory(): void
    {
        Auth::user(true, 'admin');
        Response::success((new Category())->createSubcategory(Request::json()), 201);
    }

    public function updateSubcategory(int $id): void
    {
        Auth::user(true, 'admin');
        (new Category())->updateSubcategory($id, Request::json());
        Response::success(['message' => 'Subcategory updated.']);
    }

    public function delete(int $id): void
    {
        Auth::user(true, 'admin');
        (new Category())->delete($id);
        Response::success(['message' => 'Category disabled.']);
    }

    public function deleteSubcategory(int $id): void
    {
        Auth::user(true, 'admin');
        (new Category())->deleteSubcategory($id);
        Response::success(['message' => 'Subcategory disabled.']);
    }
}
