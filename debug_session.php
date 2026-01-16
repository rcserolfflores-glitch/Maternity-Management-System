<?php
// Debug helper: shows session, cookie and DB token info for troubleshooting auto-login
// Access via: http://localhost/drea/debug_session.php
session_start();
require_once __DIR__ . '/db_connect.php';
header('Content-Type: application/json; charset=utf-8');
$out = [];
$out['now'] = date('c');
$out['session_id'] = session_id();
$out['cookies'] = [];
foreach (
    isset($_COOKIE) && is_array($_COOKIE) ? $_COOKIE : []
    as $k => $v
){
    $out['cookies'][$k] = $v;
}
$out['session'] = $_SESSION;

try {
    if (!empty($_SESSION['user_id'])) {
        $uid = intval($_SESSION['user_id']);
        $stmt = $conn->prepare("SELECT id, username, session_token, session_expires FROM users WHERE id = ? LIMIT 1");
        if ($stmt) {
            $stmt->bind_param('i', $uid);
            $stmt->execute();
            $res = $stmt->get_result();
            if ($res && $res->num_rows === 1) $out['db_user'] = $res->fetch_assoc();
            $stmt->close();
        }
    } elseif (!empty($_COOKIE['remember_token'])) {
        $rt = $_COOKIE['remember_token'];
        $stmt = $conn->prepare("SELECT id, username, session_token, session_expires FROM users WHERE session_token = ? LIMIT 1");
        if ($stmt) {
            $stmt->bind_param('s', $rt);
            $stmt->execute();
            $res = $stmt->get_result();
            if ($res && $res->num_rows === 1) $out['db_cookie_user'] = $res->fetch_assoc();
            $stmt->close();
        }
    }
} catch (Exception $e) {
    $out['db_error'] = $e->getMessage();
}

echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);

?>
