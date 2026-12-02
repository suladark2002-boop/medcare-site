<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_session.php';
require_once __DIR__ . '/database.php';
startMedcareSession();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function requiredString(array $record, string $key, int $maxLength): string
{
    $value = trim((string)($record[$key] ?? ''));
    $length = preg_match_all('/./us', $value);
    if ($value === '' || $length === false || $length > $maxLength) {
        respond(422, ['error' => 'Өрістерді дұрыс толтырыңыз: ' . $key]);
    }
    return $value;
}

function requiredNumber(array $record, string $key, float $min, float $max): float
{
    $value = filter_var($record[$key] ?? null, FILTER_VALIDATE_FLOAT);
    if ($value === false || $value < $min || $value > $max) {
        respond(422, ['error' => 'Сандық мән дұрыс емес: ' . $key]);
    }
    return (float)$value;
}

$resource = $_GET['resource'] ?? '';
$tables = [
    'appointments' => 'appointments',
    'health' => 'health_records',
];
if (!isset($tables[$resource])) {
    respond(404, ['error' => 'Мұндай ресурс жоқ']);
}
if (empty($_SESSION['user_id'])) {
    respond(401, ['error' => 'Деректерді сақтау үшін жүйеге кіріңіз.']);
}
$userId = (int)$_SESSION['user_id'];

try {
    $pdo = medcarePdo();
    medcareEnsureAuthSchema($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if ($resource === 'appointments') {
            $query = $pdo->prepare('SELECT name, phone, doctor, DATE_FORMAT(visit_at, "%Y-%m-%dT%H:%i") AS visit_at FROM appointments WHERE user_id = ? ORDER BY id DESC');
        } else {
            $query = $pdo->prepare('SELECT record_date AS date, pulse, systolic, diastolic, weight, height FROM health_records WHERE user_id = ? ORDER BY id DESC');
        }
        $query->execute([$userId]);
        $rows = $query->fetchAll();
        respond(200, $rows);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
        header('Allow: GET, PUT');
        respond(405, ['error' => 'Бұл сұрау әдісіне рұқсат жоқ']);
    }

    $records = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($records) || !array_is_list($records)) {
        respond(422, ['error' => 'Деректер тізімі жіберілуі керек']);
    }

    $pdo->beginTransaction();
    $delete = $pdo->prepare('DELETE FROM ' . $tables[$resource] . ' WHERE user_id = ?');
    $delete->execute([$userId]);
    if ($resource === 'appointments') {
        $insert = $pdo->prepare('INSERT INTO appointments (user_id, name, phone, doctor, visit_at) VALUES (?, ?, ?, ?, ?)');
        foreach ($records as $record) {
            if (!is_array($record)) respond(422, ['error' => 'Жазылу дерегі дұрыс емес']);
            $name = requiredString($record, 'name', 120);
            $phone = requiredString($record, 'phone', 40);
            $doctor = requiredString($record, 'doctor', 120);
            $visitAt = DateTime::createFromFormat('!Y-m-d\TH:i', (string)($record['visit_at'] ?? ''));
            if (!$visitAt || $visitAt->format('Y-m-d\TH:i') !== ($record['visit_at'] ?? '')) {
                respond(422, ['error' => 'Қабылдау күні дұрыс емес']);
            }
            $insert->execute([$userId, $name, $phone, $doctor, $visitAt->format('Y-m-d H:i:s')]);
        }
    } else {
        $insert = $pdo->prepare('INSERT INTO health_records (user_id, record_date, pulse, systolic, diastolic, weight, height) VALUES (?, ?, ?, ?, ?, ?, ?)');
        foreach ($records as $record) {
            if (!is_array($record)) respond(422, ['error' => 'Өлшем дерегі дұрыс емес']);
            $date = DateTime::createFromFormat('!Y-m-d', (string)($record['date'] ?? ''));
            if (!$date || $date->format('Y-m-d') !== ($record['date'] ?? '')) {
                respond(422, ['error' => 'Өлшем күні дұрыс емес']);
            }
            $insert->execute([
                $userId,
                $date->format('Y-m-d'),
                (int)requiredNumber($record, 'pulse', 30, 220),
                (int)requiredNumber($record, 'systolic', 60, 260),
                (int)requiredNumber($record, 'diastolic', 30, 160),
                requiredNumber($record, 'weight', 2, 400),
                (int)requiredNumber($record, 'height', 50, 250),
            ]);
        }
    }
    $pdo->commit();
    respond(200, ['saved' => count($records)]);
} catch (JsonException $error) {
    respond(400, ['error' => 'JSON дерегі дұрыс емес']);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log($error->getMessage());
    respond(500, ['error' => 'Сервер қатесі. Контейнер журналын тексеріңіз.']);
}
