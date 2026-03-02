#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'todos.json');

// Helper functions
function loadTodos() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Warning: Failed to load todos:', error.message);
    return [];
  }
}

function saveTodos(todos) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
  } catch (error) {
    console.error('Error saving todos:', error.message);
  }
}

function addTask(taskText) {
  const todos = loadTodos();
  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(newTask);
  saveTodos(todos);
  console.log(`✓ Task added: "${taskText}"`);
}

function listTasks() {
  const todos = loadTodos();
  if (todos.length === 0) {
    console.log('No tasks found. Add a task with: todo add "Your task"');
    return;
  }
  
  console.log('\n📋 Your Todo List:\n');
  todos.forEach((task, index) => {
    const status = task.completed ? '✓' : '○';
    const text = task.completed ? `[9m${task.text}[0m` : task.text;
    console.log(`${index + 1}. [${status}] ${text}`);
  });
  console.log('');
}

function completeTask(taskIndex) {
  const todos = loadTodos();
  const index = parseInt(taskIndex, 10);
  
  if (isNaN(index) || index < 0 || index >= todos.length) {
    console.log(`✗ Invalid task number: "${taskIndex}"`);
    return;
  }
  
  if (todos[index].completed) {
    console.log(`✓ Task is already completed: "${todos[index].text}"`);
    return;
  }
  
  todos[index].completed = true;
  saveTodos(todos);
  console.log(`✓ Task marked as completed: "${todos[index].text}"`);
}

function deleteTask(taskIndex) {
  const todos = loadTodos();
  const index = parseInt(taskIndex, 10);
  
  if (isNaN(index) || index < 0 || index >= todos.length) {
    console.log(`✗ Invalid task number: "${taskIndex}"`);
    return;
  }
  
  const deletedTask = todos.splice(index, 1)[0];
  saveTodos(todos);
  console.log(`✓ Task deleted: "${deletedTask.text}"`);
}

function showHelp() {
  console.log(`
📝 Todo CLI - Task Manager

Usage:
  todo add <task>      Add a new task
  todo list            List all tasks
  todo complete <id>   Mark a task as completed
  todo delete <id>     Delete a task
  todo help            Show this help message

Examples:
  todo add "Buy groceries"
  todo add "Finish project report"
  todo list
  todo complete 1
  todo delete 1
`);
}

// Main CLI logic
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'add':
    if (!args[1]) {
      console.log('✗ Please provide a task description');
      console.log('Usage: todo add "Your task here"');
    } else {
      addTask(args.slice(1).join(' '));
      process.exit(0);
    }
    break;
    
  case 'list':
  case 'ls':
    listTasks();
    break;
    
  case 'complete':
  case 'done':
  case 'check':
    if (!args[1]) {
      console.log('✗ Please provide a task number');
      console.log('Usage: todo complete <task-number>');
      console.log('Run "todo list" to see task numbers');
    } else {
      completeTask(args[1]);
    }
    break;
    
  case 'delete':
  case 'remove':
  case 'rm':
    if (!args[1]) {
      console.log('✗ Please provide a task number');
      console.log('Usage: todo delete <task-number>');
      console.log('Run "todo list" to see task numbers');
    } else {
      deleteTask(args[1]);
    }
    break;
    
  case 'help':
  case '--help':
  case '-h':
    showHelp();
    break;
    
  default:
    showHelp();
    process.exit(0);
}
