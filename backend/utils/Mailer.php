<?php

class Mailer
{
    private array $config;

    public function __construct()
    {
        $app = require __DIR__ . '/../config/config.php';
        $this->config = $app['mail'];
    }

    public function send(string $to, string $subject, string $html, ?string $text = null): bool
    {
        if (($this->config['mailer'] ?? '') !== 'smtp') {
            throw new RuntimeException('Only SMTP mailer is configured.');
        }

        $host = $this->config['host'];
        $port = (int) $this->config['port'];
        $transport = ($this->config['encryption'] === 'ssl' ? 'ssl://' : '') . $host;
        $socket = stream_socket_client($transport . ':' . $port, $errno, $errstr, 30, STREAM_CLIENT_CONNECT);

        if (!$socket) {
            throw new RuntimeException("SMTP connection failed: $errstr");
        }

        stream_set_timeout($socket, 30);
        $this->expect($socket, [220]);
        $this->command($socket, 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost'), [250]);
        $this->command($socket, 'AUTH LOGIN', [334]);
        $this->command($socket, base64_encode($this->config['username']), [334]);
        $this->command($socket, base64_encode($this->config['password']), [235]);
        $this->command($socket, 'MAIL FROM:<' . $this->config['from_address'] . '>', [250]);
        $this->command($socket, 'RCPT TO:<' . $to . '>', [250, 251]);
        $this->command($socket, 'DATA', [354]);

        $boundary = 'afv_' . bin2hex(random_bytes(12));
        $headers = [
            'From: ' . $this->encodeName($this->config['from_name']) . ' <' . $this->config['from_address'] . '>',
            'To: <' . $to . '>',
            'Subject: ' . $this->encodeName($subject),
            'MIME-Version: 1.0',
            'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        ];

        $body = implode("\r\n", $headers) . "\r\n\r\n"
            . "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n" . ($text ?: strip_tags($html)) . "\r\n\r\n"
            . "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n" . $html . "\r\n\r\n"
            . "--$boundary--";

        fwrite($socket, $this->dotStuff($body) . "\r\n.\r\n");
        $this->expect($socket, [250]);
        $this->command($socket, 'QUIT', [221]);
        fclose($socket);

        return true;
    }

    private function command($socket, string $command, array $expected): string
    {
        fwrite($socket, $command . "\r\n");
        return $this->expect($socket, $expected);
    }

    private function expect($socket, array $expected): string
    {
        $response = '';
        while (($line = fgets($socket, 515)) !== false) {
            $response .= $line;
            if (isset($line[3]) && $line[3] === ' ') {
                break;
            }
        }

        $code = (int) substr($response, 0, 3);
        if (!in_array($code, $expected, true)) {
            throw new RuntimeException('SMTP error: ' . trim($response));
        }

        return $response;
    }

    private function dotStuff(string $body): string
    {
        return preg_replace('/^\./m', '..', str_replace(["\r\n", "\r"], "\n", $body));
    }

    private function encodeName(string $value): string
    {
        return '=?UTF-8?B?' . base64_encode($value) . '?=';
    }
}
