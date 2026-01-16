<?php
session_start();
// Attempt to clear stored session token in DB for this user so future checks don't treat old token as active
if (isset($_SESSION['user_id'])) {
	try {
		require_once 'db_connect.php';
		$uid = intval($_SESSION['user_id']);
		$ust = $conn->prepare("UPDATE users SET session_token = NULL, session_expires = NULL WHERE id = ?");
		if ($ust) { $ust->bind_param('i', $uid); $ust->execute(); $ust->close(); }
	} catch (Exception $e) { /* ignore DB errors on logout */ }
}

// Unset all session variables
$_SESSION = array();
// Clear remember cookie (if set)
$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
setcookie('remember_token', '', time() - 3600, '/', '', $secure, true);
// Destroy the session
session_destroy();
// Clear client-side localStorage entries related to profile, then redirect to homepage
// Output a tiny HTML page that clears localStorage via JS (cannot clear localStorage from server)
?>
<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width,initial-scale=1">
	<title>Logging out…</title>
</head>
<body>
	<script>
		try {
			// Clear persisted profile info to avoid showing the previous user's avatar
			// when a different user logs in on the same browser.
			localStorage.removeItem('user_avatar');
			localStorage.removeItem('user_fullname');
			// remove any per-user id marker if present
			localStorage.removeItem('user_id');
		} catch (e) { /* ignore */ }
		// then navigate back to index
		window.location.replace('index.php');
	</script>
</body>
</html>

<?php
// end of file
?>