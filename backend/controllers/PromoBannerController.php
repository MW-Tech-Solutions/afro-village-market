<?php

class PromoBannerController
{
    public function active(): void
    {
        Response::success(['promo' => (new PromoBanner())->active()]);
    }

    public function adminIndex(): void
    {
        Auth::user(true, 'admin');
        Response::success(['promos' => (new PromoBanner())->all()]);
    }

    public function create(): void
    {
        Auth::user(true, 'admin');
        Response::success((new PromoBanner())->create(Request::json()), 201);
    }

    public function update(int $id): void
    {
        Auth::user(true, 'admin');
        (new PromoBanner())->update($id, Request::json());
        Response::success(['message' => 'Promo updated.']);
    }

    public function delete(int $id): void
    {
        Auth::user(true, 'admin');
        (new PromoBanner())->delete($id);
        Response::success(['message' => 'Promo deleted.']);
    }
}
