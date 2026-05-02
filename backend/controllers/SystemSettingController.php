<?php

class SystemSettingController
{
    public function index(): void
    {
        Auth::user(true, 'admin');
        Response::success(['settings' => (new SystemSetting())->all()]);
    }

    public function update(): void
    {
        Auth::user(true, 'admin');
        (new SystemSetting())->saveMany(Request::json());
        Response::success(['message' => 'Settings saved.']);
    }
}
