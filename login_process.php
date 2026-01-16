<?php
session_start();
require_once 'db_connect.php';

// Attempt auto-login from a persistent remember-me cookie if session is not active.
if (empty($_SESSION['user_id']) && !empty($_COOKIE['remember_token'])) {
  $rt = $_COOKIE['remember_token'];
  try {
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
        // Redirect to the user's portal
        switch ($urow['user_type']) {
          case 'patient': header('Location: patient_portal.php'); break;
          case 'doctor': header('Location: doctor_portal.php'); break;
          case 'midwife': header('Location: midwife_portal.php'); break;
          case 'clerk': header('Location: clerk_portal.php'); break;
          case 'admin': header('Location: admin_dashboard.php'); break;
          default: header('Location: index.php');
        }
        $ust->close();
        exit();
      }
      $ust->close();
    }
  } catch (Exception $e) { /* ignore cookie-based auto-login errors */ }
}

// If a session is already active, redirect to the appropriate portal.
// This prevents opening the login page in a new tab and signing in as a different user
// without first logging out of the current session.
if (!empty($_SESSION['user_id']) && ($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  switch ($_SESSION['user_type'] ?? '') {
    case 'patient': header('Location: patient_portal.php'); break;
    case 'doctor': header('Location: doctor_portal.php'); break;
    case 'midwife': header('Location: midwife_portal.php'); break;
    case 'clerk': header('Location: clerk_portal.php'); break;
    case 'admin': header('Location: admin_dashboard.php'); break;
    default: header('Location: index.php');
  }
  exit();
}

// Ensure `is_verified` column exists to avoid fatal errors on older databases.
// This is a best-effort runtime migration: if the column is missing we add it with a default of 1 (verified).
@ $colCheck = $conn->prepare("SELECT COUNT(*) AS cnt FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'is_verified'");
if ($colCheck) {
  try {
    $colCheck->execute();
    $cres = $colCheck->get_result();
    if ($cres && ($crow = $cres->fetch_assoc())) {
      if (intval($crow['cnt']) === 0) {
        @mysqli_query($conn, "ALTER TABLE users ADD COLUMN is_verified TINYINT(1) NOT NULL DEFAULT 1;");
      }
    }
  } catch (Exception $e) {
    // non-fatal: if the DB doesn't allow this, we'll gracefully proceed and handle missing column later
  }
  $colCheck->close();
}

$error = '';
$show_verify_button = false;
$verify_url = '';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if ($username === '' || $password === '') {
        $error = "Please enter both username and password.";
    } else {
        // lookup user
        $stmt = $conn->prepare("SELECT id, username, password, user_type, email FROM users WHERE username = ? LIMIT 1");
        $stmt->bind_param('s', $username);
        $stmt->execute();
        $result = $stmt->get_result();

        if (!$result || $result->num_rows !== 1) {
          $error = "Invalid username.";
        } else {
          $user = $result->fetch_assoc();
          // If there's an active PHP session for a different user, block switching accounts early
          if (!empty($_SESSION['user_id']) && intval($_SESSION['user_id']) !== intval($user['id'])) {
            $error = "You are already logged in as " . htmlspecialchars($_SESSION['username'] ?? 'another user') . ". Please log out before signing in as a different account.";
          } else {
            if (!password_verify($password, $user['password'])) {
              $error = "Invalid password.";
            } else {
                    // Check verification status (best-effort)
                    $is_verified = 1;
                    $vstmt = $conn->prepare("SELECT is_verified FROM users WHERE id = ? LIMIT 1");
                    if ($vstmt) {
                        $vstmt->bind_param('i', $user['id']);
                        $vstmt->execute();
                        $vres = $vstmt->get_result();
                        if ($vres && $vres->num_rows === 1) {
                            $vrow = $vres->fetch_assoc();
                            $is_verified = intval($vrow['is_verified']);
                        }
                        $vstmt->close();
                    }

                    if ($is_verified === 0) {
                        // offer verify link if pending registration exists
                        $pendingId = 0;
                        $pstmt = $conn->prepare("SELECT id FROM pending_registrations WHERE username = ? OR email = ? ORDER BY id DESC LIMIT 1");
                        if ($pstmt) {
                            $emailVal = isset($user['email']) ? $user['email'] : '';
                            $pstmt->bind_param('ss', $user['username'], $emailVal);
                            $pstmt->execute();
                            $pres = $pstmt->get_result();
                            if ($pres && $pres->num_rows) { $prow = $pres->fetch_assoc(); $pendingId = intval($prow['id']); }
                            $pstmt->close();
                        }
                        $error = "Your account is not verified. Please verify it.";
                        $show_verify_button = true;
                        $verify_url = $pendingId ? 'id_verification.php?pid=' . $pendingId : 'id_verification.php';
                    } else {
                        // successful login: regenerate session and set session token
                        session_regenerate_id(true);
                        $_SESSION['user_id'] = $user['id'];
                        $_SESSION['username'] = $user['username'];
                        $_SESSION['user_type'] = $user['user_type'];

                        // ensure columns exist (best-effort)
                        @ $colCheck2 = $conn->prepare("SELECT COUNT(*) AS cnt FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'session_token'");
                        if ($colCheck2) {
                            try { $colCheck2->execute(); $cres2 = $colCheck2->get_result(); if ($cres2 && ($crow2 = $cres2->fetch_assoc())) { if (intval($crow2['cnt']) === 0) { @mysqli_query($conn, "ALTER TABLE users ADD COLUMN session_token VARCHAR(128) DEFAULT NULL; ALTER TABLE users ADD COLUMN session_expires DATETIME DEFAULT NULL;"); } } } catch (Exception $e) {}
                            $colCheck2->close();
                        }

                        try { $token = bin2hex(random_bytes(32)); } catch (Exception $e) { $token = bin2hex(md5(uniqid('', true))); }
                        $_SESSION['session_token'] = $token;
                        $expires = date('Y-m-d H:i:s', time() + 86400);
                        try { $ustmt = $conn->prepare("UPDATE users SET session_token = ?, session_expires = ? WHERE id = ?"); if ($ustmt) { $ustmt->bind_param('ssi', $token, $expires, $user['id']); $ustmt->execute(); $ustmt->close(); } } catch (Exception $e) {}
                        // set a persistent cookie so the user is automatically logged in on this device
                        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
                        setcookie('remember_token', $token, time() + 86400, '/', '', $secure, true);

                        // load role-specific profile info (avatar/name)
                        $map = [ 'doctor'=>'doctor_info', 'midwife'=>'midwife_info', 'admin'=>'admin_info', 'clerk'=>'clerk_info' ];
                        if (isset($map[$user['user_type']])) {
                            $tbl = $map[$user['user_type']];
                            try {
                                $pstmt = $conn->prepare("SELECT name, avatar_url FROM {$tbl} WHERE user_id = ? LIMIT 1");
                                if ($pstmt) { $pstmt->bind_param('i', $user['id']); $pstmt->execute(); $pres = $pstmt->get_result(); if ($pres && $pres->num_rows === 1) { $r = $pres->fetch_assoc(); if (!empty($r['avatar_url'])) $_SESSION['user_avatar'] = $r['avatar_url']; if (!empty($r['name'])) { $_SESSION['username'] = $r['name']; $_SESSION['user_fullname'] = $r['name']; } } $pstmt->close(); }
                            } catch (Exception $e) { }
                        }

                        // redirect to appropriate portal
                        switch ($user['user_type']) {
                            case 'patient': header('Location: patient_portal.php'); break;
                            case 'doctor': header('Location: doctor_portal.php'); break;
                            case 'midwife': header('Location: midwife_portal.php'); break;
                            case 'clerk': header('Location: clerk_portal.php'); break;
                            case 'admin': header('Location: admin_dashboard.php'); break;
                            default: header('Location: index.php');
                        }
                        exit();
                    }
                }
            }
        }
        if ($stmt) $stmt->close();
    }
}

$conn->close();

?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>Login - Drea Lying-In Clinic</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

<style>
*{box-sizing:border-box;margin:0;padding:0}
body{
  font-family:'Inter',sans-serif;
  background:#f6f2fc;
  min-height:100vh;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
}
.container{
  display:flex;
  flex:1;
  width:100%;
  min-height:calc(100vh - 80px);
}
.left-panel{
  flex:1;
  background: linear-gradient(90deg,#2b1b4f,#3b2c65); /* match header gradient */
  color: #fff;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  text-align:center;
  padding:40px;
  position:relative;
}
.left-panel img{
  width:180px;
  height:180px;
  border-radius:50%;
  object-fit:cover;
  margin-bottom:30px;
  border:4px solid #fff;
  box-shadow:0 8px 20px rgba(0,0,0,0.15);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.left-panel img:hover{
  transform: scale(1.05);
  box-shadow:0 12px 25px rgba(0,0,0,0.25);
}
.left-panel h1{
  font-family:'Poppins',sans-serif;
  font-size:34px;
  font-weight:700;
  margin-bottom:20px;
  color:#ffffff;
  text-shadow:0 2px 10px rgba(0,0,0,0.25);
}
.left-panel p{
  font-size:17px;
  line-height:1.7;
  max-width:560px;
  margin-bottom:20px;
  color: rgba(255,255,255,0.9);
  text-shadow:0 1px 0 rgba(0,0,0,0.05);
}
.left-panel .verse{
  font-size:15px;
  font-style:italic;
  opacity:0.95;
  max-width:500px;
  color: rgba(255,255,255,0.9);
}
.right-panel{
  flex:1;
  background:#fff;
  display:flex;
  flex-direction:column;
  justify-content:center;
  align-items:center;
  padding:50px;
  position:relative;
  border-radius:0;
  box-shadow:0 10px 30px rgba(0,0,0,0.08);
}
.home-btn{
  position:absolute;
  top:30px;
  left:30px;
  background:#a48de7;
  color:#fff;
  padding:12px 22px;
  border:none;
  border-radius:25px;
  cursor:pointer;
  font-size:15px;
  font-weight:500;
  font-family:'Inter',sans-serif;
  box-shadow:0 2px 6px rgba(0,0,0,0.15);
  transition:.2s;
}
.home-btn:hover{background:#9077d1;}
.form-box{
  width:100%;
  max-width:420px;
}
h2{
  text-align:center;
  margin-bottom:10px;
  font-size:30px;
  color:#8a70d6;
  font-family:'Poppins',sans-serif;
  font-weight:700;
}
p.subtext{
  text-align:center;
  margin-bottom:25px;
  color:#555;
  font-size:16px;
  line-height:1.5;
}
input[type=text],
input[type=password]{
  width:100%;
  padding:15px;
  margin-bottom:18px;
  border:1px solid #ccc;
  border-radius:8px;
  font-size:16px;
  transition:border-color .2s, box-shadow .2s;
}
input:focus{
  border-color:#a48de7;
  outline:none;
  box-shadow:0 0 10px rgba(164,141,231,0.3);
}
button.login-btn{
  width:100%;
  padding:16px;
  background:#a48de7;
  color:#fff;
  font-size:17px;
  font-weight:600;
  border:none;
  border-radius:25px;
  cursor:pointer;
  transition:.3s;
  font-family:'Inter',sans-serif;
}
button.login-btn:hover{
  background:#9077d1;
}
.error{
  text-align:center;
  margin-bottom:15px;
  font-size:15px;
  color:red;
}
.signup-link{
  text-align:center;
  margin-top:18px;
  font-size:16px;
  color:#555;
}
.signup-link a{
  color:#a48de7;
  font-weight:600;
  text-decoration:none;
}
.signup-link a:hover{
  text-decoration:underline;
}

/* Footer */
footer{
  background: linear-gradient(90deg,#2b1b4f,#3b2c65);
  text-align:center;
  padding:20px 10px;
  font-size:14px;
  color:#fff;
  font-family:'Inter',sans-serif;
  box-shadow:0 -6px 20px rgba(0,0,0,0.25);
}
footer i{
  color:#fff;
  margin-right:5px;
}

@media(max-width:900px){
  .container{flex-direction:column}
  .left-panel,.right-panel{width:100%;height:auto;padding:40px 20px}
  .left-panel h1{font-size:28px}
  .left-panel p,.left-panel .verse{font-size:15px}
  .form-box{max-width:100%}
  .home-btn{position:relative;top:auto;left:auto;margin-bottom:20px}
  .left-panel img{width:140px;height:140px;}
}

/* Keep left panel visible on larger screens while the user scrolls the page */
@media(min-width:901px){
  .left-panel{ position:sticky; top:0; height:100vh; overflow:auto; }
}
</style>
</head>
<body>
<div class="container">
  <!-- LEFT SIDE -->
  <div class="left-panel">
    <img src="assets/images/logodrea.jpg" alt="Clinic Logo" />
    <h1>Welcome to<br>Drea Lying-In Clinic</h1>
    <p>
      But because of his great love for us, God, who is rich in MERCY,
      made us alive with Christ even when we were dead in transgressions— 
      it is by grace you have been saved.
    </p>
    <div class="verse">– Ephesians 2:4-5</div>
  </div>

  <!-- RIGHT SIDE -->
  <div class="right-panel">
    <button class="home-btn" onclick="window.location.href='index.php'">Home</button>
    <div class="form-box">
      <h2>Log In</h2>
      <p class="subtext">Demonstrating God's love and compassion for women and their babies.</p>

      <?php if ($error): ?>
        <div class="error"><?php echo htmlspecialchars($error); ?></div>
      <?php endif; ?>
      <?php if (!empty($_SESSION['fp_message'])): ?>
        <div class="error"><?php echo htmlspecialchars($_SESSION['fp_message']); unset($_SESSION['fp_message']); ?></div>
      <?php endif; ?>
      <?php if ($error === "Invalid username."): ?>
        <div class="error">Not Verified Account!</div>
      <?php endif; ?>
      <?php if (!empty($show_verify_button) && !empty($verify_url)): ?>
        <div style="text-align:center;margin-top:12px">
          <a href="<?php echo htmlspecialchars($verify_url); ?>" class="login-btn" style="display:inline-block;text-decoration:none">Verify Account</a>
        </div>
      <?php endif; ?>

      <form method="POST">
        <input type="text" name="username" placeholder="Username" required
          value="<?php echo isset($_POST['username']) ? htmlspecialchars($_POST['username']) : ''; ?>">
        <input type="password" name="password" placeholder="Password" required>
        <button type="submit" class="login-btn">Log In</button>
      </form>
      <div style="text-align:center;margin-top:12px">
        <a href="forgot_password.php" style="color:#a48de7;display:inline-block;margin-top:12px">Forgot password?</a>
      </div>
      <div class="signup-link">
        Don’t have an account? <a href="sign-up_process.php">Sign up here</a>
      </div>
    </div>
  </div>
</div>

</body>
</html>
