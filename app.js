const API_URL = '/api/todos';

const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const todoList = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const refreshBtn = document.getElementById('refresh-btn');

// Load todos on page load
document.addEventListener('DOMContentLoaded', loadTodos);

// Handle form submission
todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  
  if (!text) return;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to add task' }));
      console.error('Error adding task:', error.error || 'Server error');
      return;
    }
    
    taskInput.value = '';
    loadTodos();
  } catch (error) {
    console.error('Error adding task:', error);
  }
});

// Refresh button
refreshBtn.addEventListener('click', loadTodos);

// Load all todos
async function loadTodos() {
  try {
    const response = await fetch(API_URL);
    
    if (!response.ok) {
      console.error('Error loading todos: Server returned', response.status);
      return;
    }
    
    const todos = await response.json();
    renderTodos(todos);
  } catch (error) {
    console.error('Error loading todos:', error);
  }
}

// Render todos to the DOM
function renderTodos(todos) {
  todoList.innerHTML = '';

  if (todos.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }

  emptyMessage.classList.add('hidden');

  todos.forEach((task) => {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    // Create checkbox with proper event listener
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    // Create text span
    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    // Create actions container
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    // Create delete button with proper event listener
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTodo(task.id));

    actionsDiv.appendChild(deleteBtn);
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actionsDiv);

    todoList.appendChild(li);
  });
}

// Toggle task completion
async function toggleComplete(id) {
  try {
    await fetch(`${API_URL}/complete/${id}`, {
      method: 'POST'
    });
    loadTodos();
  } catch (error) {
    console.error('Error completing task:', error);
  }
}

// Delete a task
async function deleteTodo(id) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    loadTodos();
  } catch (error) {
    console.error('Error deleting task:', error);
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
