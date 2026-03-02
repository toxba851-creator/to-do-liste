const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const TODO_FILE = path.join(__dirname, 'todos.json');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json'
};

function getTodos() {
  try {
    if (!fs.existsSync(TODO_FILE)) {
      return [];
    }
    const data = fs.readFileSync(TODO_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Warning: Failed to parse todos.json, starting fresh:', error.message);
    return [];
  }
}

function saveTodos(todos) {
  fs.writeFileSync(TODO_FILE, JSON.stringify(todos, null, 2));
}

function addTask(text) {
  const todos = getTodos();
  const newTask = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(newTask);
  saveTodos(todos);
  return newTask;
}

function completeTask(id) {
  const todos = getTodos();
  const task = todos.find(t => t.id === id);
  if (task) {
    task.completed = true;
    saveTodos(todos);
    return task;
  }
  return null;
}

function deleteTask(id) {
  const todos = getTodos();
  const index = todos.findIndex(t => t.id === id);
  if (index !== -1) {
    const deleted = todos.splice(index, 1)[0];
    saveTodos(todos);
    return deleted;
  }
  return null;
}

const server = http.createServer((req, res) => {
  // CORS headers - restrict to localhost for development
  const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API routes
  if (req.url === '/api/todos' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(getTodos()));
    return;
  }

  if (req.url === '/api/todos' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { text } = JSON.parse(body);
        
        // Input validation
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Task text is required' }));
          return;
        }
        
        if (text.trim().length > 500) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Task text must be 500 characters or less' }));
          return;
        }
        
        const task = addTask(text.trim());
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(task));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON format' }));
      }
    });
    return;
  }

  if (req.url.startsWith('/api/todos/complete/') && req.method === 'POST') {
    const id = Number(req.url.split('/').pop());
    const task = completeTask(id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(task || { error: 'Task not found' }));
    return;
  }

  if (req.url.startsWith('/api/todos/') && req.method === 'DELETE') {
    const id = Number(req.url.split('/').pop());
    const task = deleteTask(id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(task || { error: 'Task not found' }));
    return;
  }

  // Serve static files
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);

  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'text/plain';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('File not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

server.listen(PORT, () => {
  console.log(`🌐 Todo CLI Frontend running at http://localhost:${PORT}`);
});
