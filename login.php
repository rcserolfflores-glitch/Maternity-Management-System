<?php
session_start();

// If a session user exists, redirect to homepage so new tabs auto-login
if (!empty($_SESSION['user_id'])) {
    header('Location: homepage.php');
    exit;
}

// Not logged in: use the existing login implementation
require_once __DIR__ . '/login_process.php';
?>
