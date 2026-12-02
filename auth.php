<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_session.php';
require_once __DIR__ . '/database.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
startMedcareSession();

function authRespond(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function requireAuthCsrf(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        authRespond(403, ['error' => 'Қауіпсіздік токені жарамсыз. Бетті жаңартыңыз.']);
    }
}

function currentAuthUser(): ?array
{
    if (empty($_SESSION['user_id'])) return null;
    return ['id' => (int)$_SESSION['user_id'], 'name' => (string)$_SESSION['user_name'], 'email' => (string)$_SESSION['user_email']];
}

$action = (string)($_GET['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'csrf' && $method === 'GET') {
    if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    authRespond(200, ['csrfToken' => $_SESSION['csrf_token']]);
}

if ($action === 'me' && $method === 'GET') {
    $user = currentAuthUser();
    if (!$user) authRespond(401, ['error' => 'Жүйеге кіріңіз.']);
    authRespond(200, ['user' => $user]);
}

if ($method !== 'POST') {
    header('Allow: GET, POST');
    authRespond(405, ['error' => 'Бұл сұрау әдісіне рұқсат жоқ.']);
}
requireAuthCsrf();

if ($action === 'logout') {
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    authRespond(200, ['loggedOut' => true]);
}

try {
    $payload = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($payload)) authRespond(422, ['error' => 'Форма деректері дұрыс емес.']);
    $pdo = medcarePdo();
    medcareEnsureAuthSchema($pdo);

    if ($action === 'register') {
        $name = trim((string)($payload['name'] ?? ''));
        $email = strtolower(trim((string)($payload['email'] ?? '')));
        $password = (string)($payload['password'] ?? '');
        $nameLength = preg_match_all('/./us', $name);
        if ($nameLength === false || $nameLength < 2 || $nameLength > 120) authRespond(422, ['error' => 'Аты-жөніңізді 2–120 таңба аралығында енгізіңіз.']);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) authRespond(422, ['error' => 'Электрондық пошта мекенжайын дұрыс енгізіңіз.']);
        if (strlen($password) < 8 || strlen($password) > 200) authRespond(422, ['error' => 'Құпиясөз кемінде 8 таңбадан тұруы керек.']);
        $insert = $pdo->prepare('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)');
        try {
            $insert->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') authRespond(409, ['error' => 'Бұл электрондық пошта бұрын тіркелген. Кіру бөлімін пайдаланыңыз.']);
            throw $error;
        }
        $userId = (int)$pdo->lastInsertId();
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        $_SESSION['user_name'] = $name;
        $_SESSION['user_email'] = $email;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        authRespond(201, ['user' => currentAuthUser(), 'csrfToken' => $_SESSION['csrf_token']]);
    }

    if ($action === 'login') {
        $email = strtolower(trim((string)($payload['email'] ?? '')));
        $password = (string)($payload['password'] ?? '');
        $lookup = $pdo->prepare('SELECT id, full_name, email, password_hash FROM users WHERE email = ? LIMIT 1');
        $lookup->execute([$email]);
        $user = $lookup->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            authRespond(401, ['error' => 'Электрондық пошта немесе құпиясөз қате.']);
        }
        if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
            $update = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
            $update->execute([password_hash($password, PASSWORD_DEFAULT), $user['id']]);
        }
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_name'] = $user['full_name'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        authRespond(200, ['user' => currentAuthUser(), 'csrfToken' => $_SESSION['csrf_token']]);
    }

    authRespond(404, ['error' => 'Сұралған әрекет табылмады.']);
} catch (JsonException $error) {
    authRespond(400, ['error' => 'JSON дерегі дұрыс емес.']);
} catch (Throwable $error) {
    error_log($error->getMessage());
    authRespond(500, ['error' => 'Сервер қатесі. Docker журналын тексеріңіз.']);
}
