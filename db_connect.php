<?php
$servername = "localhost";
$username = "root";
$password = "";
$database = "drea_db";

// Create connection
$conn = new mysqli($servername, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Ensure a session is active so we can restore or validate session state
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

// Best-effort migration: ensure session_token/session_expires columns exist
@ $colCheck = $conn->prepare("SELECT COUNT(*) AS cnt FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'session_token'");
if ($colCheck) {
    try { $colCheck->execute(); $cres = $colCheck->get_result(); if ($cres && ($crow = $cres->fetch_assoc())) { if (intval($crow['cnt']) === 0) { @mysqli_query($conn, "ALTER TABLE users ADD COLUMN session_token VARCHAR(128) DEFAULT NULL; ALTER TABLE users ADD COLUMN session_expires DATETIME DEFAULT NULL;"); } } } catch (Exception $e) { }
    $colCheck->close();
}

// Attempt cookie-based auto-login if no session exists but a persistent token is present
if (empty($_SESSION['user_id']) && !empty($_COOKIE['remember_token'])) {
    try {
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
    } catch (Exception $e) { /* non-fatal */ }
}

// If a user session is active, validate the stored DB token matches the session token
if (!empty($_SESSION['user_id'])) {
    $uid = intval($_SESSION['user_id']);
    try{
        $s = $conn->prepare("SELECT session_token, session_expires FROM users WHERE id = ? LIMIT 1");
        if ($s) {
            $s->bind_param('i', $uid);
            $s->execute();
            $r = $s->get_result();
            if ($r && $r->num_rows === 1) {
                $row = $r->fetch_assoc();
                $dbToken = $row['session_token'];
                $dbExpires = $row['session_expires'];
                $now = date('Y-m-d H:i:s');
                $sessionToken = isset($_SESSION['session_token']) ? $_SESSION['session_token'] : null;
                if (($dbToken && !$sessionToken) || ($dbToken && $sessionToken && !hash_equals($dbToken, $sessionToken)) ) {
                    try{ session_unset(); session_destroy(); }catch(Exception $e){}
                    if (isset($_COOKIE[session_name()])) { setcookie(session_name(), '', time() - 3600, '/'); }
                } else if ($dbExpires && $dbExpires < $now) {
                    try{ session_unset(); session_destroy(); }catch(Exception $e){}
                    if (isset($_COOKIE[session_name()])) { setcookie(session_name(), '', time() - 3600, '/'); }
                }
            }
            $s->close();
        }
    }catch(Exception $e){ /* non-fatal */ }
}
?>
