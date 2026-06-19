<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Accept JSON or form-encoded body
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!$input) {
    $input = $_POST;
}

// Sanitise inputs
$name    = strip_tags(trim($input['name']    ?? ''));
$company = strip_tags(trim($input['company'] ?? ''));
$email   = filter_var(trim($input['email']   ?? ''), FILTER_SANITIZE_EMAIL);
$phone   = strip_tags(trim($input['phone']   ?? ''));
$mineral = strip_tags(trim($input['mineral'] ?? ''));
$volume  = strip_tags(trim($input['volume']  ?? ''));
$message = strip_tags(trim($input['message'] ?? ''));

// Validate required fields
if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Name and a valid email address are required.']);
    exit;
}

$to      = 'trade@corvexlogistic.com';
$subject = 'Trade Enquiry — ' . $name . ($company ? ' (' . $company . ')' : '');

$body  = "New trade enquiry from corvexlogistic.com\n";
$body .= str_repeat('-', 48) . "\n\n";
$body .= "Name:    $name\n";
if ($company) $body .= "Company: $company\n";
$body .= "Email:   $email\n";
if ($phone)   $body .= "Phone:   $phone\n";
if ($mineral) $body .= "Mineral: $mineral\n";
if ($volume)  $body .= "Volume:  $volume\n";
if ($message) $body .= "\nBrief:\n$message\n";
$body .= "\n" . str_repeat('-', 48) . "\n";
$body .= "Sent: " . date('Y-m-d H:i:s T') . "\n";

$headers  = "From: website@corvexlogistic.com\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

if (mail($to, $subject, $body, $headers)) {
    // Also save to a local log as backup
    $log = [
        'receivedAt' => date('c'),
        'name'    => $name,
        'company' => $company,
        'email'   => $email,
        'phone'   => $phone,
        'mineral' => $mineral,
        'volume'  => $volume,
        'message' => $message,
    ];
    $logFile = __DIR__ . '/data/enquiries.json';
    $existing = [];
    if (file_exists($logFile)) {
        $existing = json_decode(file_get_contents($logFile), true) ?: [];
    }
    array_unshift($existing, $log);
    file_put_contents($logFile, json_encode($existing, JSON_PRETTY_PRINT));

    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Mail could not be sent. Please email us directly at trade@corvexlogistic.com']);
}
