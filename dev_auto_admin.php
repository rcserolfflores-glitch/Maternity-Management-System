<?php
// Development helper: automatically log in the first admin user when running on localhost
// WARNING: This file is for local development only. It will auto-create a session
// for the first user with user_type='admin' if no session exists and the host is localhost.

if (php_sapi_name() === 'cli') return;
$host = $_SERVER['HTTP_HOST'] ?? '';
// only allow on localhost or 127.0.0.1
if (strpos($host, 'localhost') === false && strpos($host, '127.0.0.1') === false) {
    return;
}

if (session_status() !== PHP_SESSION_ACTIVE) session_start();
if (!empty($_SESSION['user_id'])) return; // already logged in

// Connect to DB and pick an admin user
require_once __DIR__ . '/db_connect.php';
try {
    $stmt = $conn->prepare("SELECT id, username FROM users WHERE user_type = 'admin' ORDER BY id ASC LIMIT 1");
    if ($stmt) {
        $stmt->execute();
        $res = $stmt->get_result();
        if ($res && $res->num_rows === 1) {
            $u = $res->fetch_assoc();
            // create session
            session_regenerate_id(true);
            $_SESSION['user_id'] = intval($u['id']);
            $_SESSION['username'] = $u['username'];
            $_SESSION['user_type'] = 'admin';

            // create remember token and update DB (reuse login_process logic)
            try { $token = bin2hex(random_bytes(32)); } catch (Exception $e) { $token = bin2hex(md5(uniqid('', true))); }
            $_SESSION['session_token'] = $token;
            $expires = date('Y-m-d H:i:s', time() + 86400);
            $ust = $conn->prepare("UPDATE users SET session_token = ?, session_expires = ? WHERE id = ?");
            if ($ust) { $ust->bind_param('ssi', $token, $expires, $_SESSION['user_id']); $ust->execute(); $ust->close(); }
            $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
            setcookie('remember_token', $token, time() + 86400, '/', '', $secure, true);
        }
        $stmt->close();
    }
} catch (Exception $e) {
    // ignore errors in dev helper
}

?>
