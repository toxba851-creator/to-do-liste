<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dataFile = __DIR__ . '/todos.json';

function getTodos() {
    global $dataFile;
    if (!file_exists($dataFile)) {
        return [];
    }
    $data = file_get_contents($dataFile);
    $todos = json_decode($data, true);
    return $todos ?: [];
}

function saveTodos($todos) {
    global $dataFile;
    file_put_contents($dataFile, json_encode($todos, JSON_PRETTY_PRINT));
}

function addTask($text) {
    $todos = getTodos();
    $newTask = [
        'id' => time(),
        'text' => $text,
        'completed' => false,
        'createdAt' => date('c')
    ];
    $todos[] = $newTask;
    saveTodos($todos);
    return $newTask;
}

function completeTask($id) {
    $todos = getTodos();
    foreach ($todos as &$task) {
        if ($task['id'] == $id) {
            $task['completed'] = true;
            saveTodos($todos);
            return $task;
        }
    }
    return null;
}

function deleteTask($id) {
    $todos = getTodos();
    foreach ($todos as $index => $task) {
        if ($task['id'] == $id) {
            $deleted = $todos[$index];
            array_splice($todos, $index, 1);
            saveTodos($todos);
            return $deleted;
        }
    }
    return null;
}

$method = $_SERVER['REQUEST_METHOD'];
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

// API routes
if ($path === '/api/todos' || $path === '/api/todos/') {
    if ($method === 'GET') {
        echo json_encode(getTodos());
        exit;
    }
    
    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $text = isset($input['text']) ? trim($input['text']) : '';
        
        if (empty($text)) {
            http_response_code(400);
            echo json_encode(['error' => 'Task text is required']);
            exit;
        }
        
        if (strlen($text) > 500) {
            http_response_code(400);
            echo json_encode(['error' => 'Task text must be 500 characters or less']);
            exit;
        }
        
        $task = addTask($text);
        http_response_code(201);
        echo json_encode($task);
        exit;
    }
}

if (preg_match('#^/api/todos/complete/(\d+)$#', $path, $matches) && $method === 'POST') {
    $id = $matches[1];
    $task = completeTask($id);
    echo json_encode($task ?: ['error' => 'Task not found']);
    exit;
}

if (preg_match('#^/api/todos/(\d+)$#', $path, $matches) && $method === 'DELETE') {
    $id = $matches[1];
    $task = deleteTask($id);
    echo json_encode($task ?: ['error' => 'Task not found']);
    exit;
}

// Serve static files
$filePath = $path === '/' ? '/index.html' : $path;
$fullPath = __DIR__ . $filePath;

if (file_exists($fullPath) && is_file($fullPath)) {
    $ext = pathinfo($fullPath, PATHINFO_EXTENSION);
    $mimeTypes = [
        'html' => 'text/html',
        'css' => 'text/css',
        'js' => 'application/javascript',
        'json' => 'application/json'
    ];
    
    if (isset($mimeTypes[$ext])) {
        header('Content-Type: ' . $mimeTypes[$ext]);
    }
    
    readfile($fullPath);
    exit;
}

http_response_code(404);
echo 'File not found';
