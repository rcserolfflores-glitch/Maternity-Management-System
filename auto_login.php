<?php
// Restores session from persistent "remember_token" cookie when no session exists.
// Safe, minimal logic that mirrors login_process.php's cookie auto-login.
if (session_status() !== PHP_SESSION_ACTIVE) session_start();
if (empty($_SESSION['user_id']) && !empty($_COOKIE['remember_token'])) {
    try {
        require_once __DIR__ . '/db_connect.php';
        $rt = $_COOKIE['remember_token'];
        $ust = $conn->prepare("SELECT id, username, user_type FROM users WHERE session_token = ? AND session_expires > NOW() LIMIT 1");
        if ($ust) {
            $ust->bind_param('s', $rt);
            $ust->execute();
            $ures = $ust->get_result();
            if ($ures && $ures->num_rows === 1) {
                $urow = $ures->fetch_assoc();
                session_regenerate_id(true);
                $_SESSION['user_id'] = $urow['id'];
                $_SESSION['username'] = $urow['username'];
                $_SESSION['user_type'] = $urow['user_type'];
                $_SESSION['session_token'] = $rt;
            }
            $ust->close();
        }
    } catch (Exception $e) {
        // non-fatal — if DB errors occur, do nothing and let normal guest flow continue
    }
}

?>
