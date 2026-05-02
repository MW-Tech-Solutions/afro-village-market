<?php

class UploadController
{
    public function images(): void
    {
        Auth::user(true, 'admin');

        if (empty($_FILES['images'])) {
            Response::error('No image files were uploaded.', 422);
        }

        $files = $this->normalize($_FILES['images']);
        $urls = [];

        foreach ($files as $file) {
            $urls[] = $this->store($file);
        }

        Response::success(['urls' => $urls], 201);
    }

    private function normalize(array $files): array
    {
        if (!is_array($files['name'])) {
            return [$files];
        }

        $normalized = [];
        foreach ($files['name'] as $index => $name) {
            $normalized[] = [
                'name' => $name,
                'type' => $files['type'][$index],
                'tmp_name' => $files['tmp_name'][$index],
                'error' => $files['error'][$index],
                'size' => $files['size'][$index],
            ];
        }

        return $normalized;
    }

    private function store(array $file): string
    {
        if ($file['error'] !== UPLOAD_ERR_OK) {
            Response::error($this->uploadError($file['error']), 422, ['file' => $file['name'] ?? null]);
        }

        if ($file['size'] > 5 * 1024 * 1024) {
            Response::error('Image files must not exceed 5MB.', 422);
        }

        $mime = mime_content_type($file['tmp_name']) ?: ($file['type'] ?? '');
        $extensions = [
            'image/jpeg' => 'jpg',
            'image/jpg' => 'jpg',
            'image/pjpeg' => 'jpg',
            'image/png' => 'png',
            'image/x-png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
        ];

        if (!isset($extensions[$mime])) {
            Response::error('Only JPG, PNG, WEBP, and GIF images are allowed.', 422);
        }

        $directory = __DIR__ . '/../public/uploads';
        if (!is_dir($directory)) {
            mkdir($directory, 0775, true);
        }

        $filename = date('YmdHis') . '-' . bin2hex(random_bytes(8)) . '.' . $extensions[$mime];
        $target = $directory . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $target)) {
            Response::error('Could not save uploaded image.', 500);
        }

        $config = require __DIR__ . '/../config/config.php';
        return rtrim($config['app_url'], '/') . '/backend/public/uploads/' . $filename;
    }

    private function uploadError(int $code): string
    {
        return match ($code) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Image files must not exceed 5MB. Check PHP upload limits if this file is under 5MB.',
            UPLOAD_ERR_PARTIAL => 'The image upload was interrupted. Please try again.',
            UPLOAD_ERR_NO_FILE => 'No image file was selected.',
            UPLOAD_ERR_NO_TMP_DIR => 'Server upload temp folder is missing.',
            UPLOAD_ERR_CANT_WRITE => 'Server could not write the uploaded image.',
            UPLOAD_ERR_EXTENSION => 'A PHP extension blocked the image upload.',
            default => 'One or more images failed to upload.',
        };
    }
}
