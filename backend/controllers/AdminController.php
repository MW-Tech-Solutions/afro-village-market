<?php

class AdminController
{
    public function users(): void
    {
        Auth::user(true, 'admin');
        Response::success(['users' => (new User())->all()]);
    }

    public function createUser(): void
    {
        Auth::user(true, 'admin');
        Response::success(['user' => (new User())->create(Request::json())], 201);
    }

    public function updateUser(int $id): void
    {
        Auth::user(true, 'admin');
        (new User())->update($id, Request::json());
        Response::success(['message' => 'User updated.']);
    }

    public function deleteUser(int $id): void
    {
        Auth::user(true, 'admin');
        (new User())->delete($id);
        Response::success(['message' => 'User deleted.']);
    }
}
