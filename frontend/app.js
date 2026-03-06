// API Configuration
const API_URL = window.location.origin;
let authToken = localStorage.getItem('token');
let currentUser = localStorage.getItem('username');
let currentFilter = 'all';

// DOM Elements
const authSection = document.getElementById('auth-section');
const taskSection = document.getElementById('task-section');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const createTaskForm = document.getElementById('createTaskForm');
const tasksList = document.getElementById('tasks-list');
const noTasksMessage = document.getElementById('no-tasks');
const usernameDisplay = document.getElementById('username-display');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    if (authToken && currentUser) {
        showTaskSection();
        loadTasks();
    } else {
        showAuthSection();
    }

    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Auth form switching
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
        clearMessage('auth-message');
    });

    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
        clearMessage('auth-message');
    });

    // Form submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    createTaskForm.addEventListener('submit', handleCreateTask);

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            loadTasks();
        });
    });
}

// Authentication Functions
async function handleRegister(e) {
    e.preventDefault();
    
    const email = document.getElementById('register-email').value;
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;

    if (password.length < 6) {
        showMessage('auth-message', 'Password must be at least 6 characters', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, username, password })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('auth-message', 'Registration successful! Please login.', 'success');
            setTimeout(() => {
                document.getElementById('show-login').click();
            }, 1500);
        } else {
            showMessage('auth-message', data.detail || 'Registration failed', 'error');
        }
    } catch (error) {
        showMessage('auth-message', 'Network error. Please try again.', 'error');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.access_token;
            currentUser = username;
            localStorage.setItem('token', authToken);
            localStorage.setItem('username', username);
            
            showTaskSection();
            loadTasks();
        } else {
            showMessage('auth-message', data.detail || 'Login failed', 'error');
        }
    } catch (error) {
        showMessage('auth-message', 'Network error. Please try again.', 'error');
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    
    loginForm.reset();
    showAuthSection();
}

// Task Functions
async function loadTasks() {
    try {
        let url = `${API_URL}/tasks`;
        
        // Add filter parameter
        if (currentFilter === 'completed') {
            url += '?completed=true';
        } else if (currentFilter === 'active') {
            url += '?completed=false';
        }

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const tasks = await response.json();
            displayTasks(tasks);
        } else if (response.status === 401) {
            handleLogout();
        } else {
            showMessage('task-message', 'Failed to load tasks', 'error');
        }
    } catch (error) {
        showMessage('task-message', 'Network error. Please try again.', 'error');
    }
}

async function handleCreateTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();

    if (!title) {
        showMessage('task-message', 'Task title is required', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                title,
                description: description || null,
                completed: false
            })
        });

        if (response.ok) {
            createTaskForm.reset();
            showMessage('task-message', 'Task created successfully!', 'success');
            setTimeout(() => clearMessage('task-message'), 2000);
            loadTasks();
        } else if (response.status === 401) {
            handleLogout();
        } else {
            const data = await response.json();
            showMessage('task-message', data.detail || 'Failed to create task', 'error');
        }
    } catch (error) {
        showMessage('task-message', 'Network error. Please try again.', 'error');
    }
}

async function toggleTaskComplete(taskId, completed) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ completed })
        });

        if (response.ok) {
            loadTasks();
        } else if (response.status === 401) {
            handleLogout();
        } else {
            showMessage('task-message', 'Failed to update task', 'error');
        }
    } catch (error) {
        showMessage('task-message', 'Network error. Please try again.', 'error');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok || response.status === 204) {
            showMessage('task-message', 'Task deleted successfully!', 'success');
            setTimeout(() => clearMessage('task-message'), 2000);
            loadTasks();
        } else if (response.status === 401) {
            handleLogout();
        } else {
            showMessage('task-message', 'Failed to delete task', 'error');
        }
    } catch (error) {
        showMessage('task-message', 'Network error. Please try again.', 'error');
    }
}

// Display Functions
function displayTasks(tasks) {
    tasksList.innerHTML = '';
    
    if (tasks.length === 0) {
        noTasksMessage.classList.remove('hidden');
        return;
    }
    
    noTasksMessage.classList.add('hidden');
    
    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    const createdDate = new Date(task.created_at).toLocaleDateString();
    
    taskDiv.innerHTML = `
        <div class="task-header">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                   onchange="toggleTaskComplete(${task.id}, this.checked)">
            <div class="task-title">${escapeHtml(task.title)}</div>
        </div>
        ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
        <div class="task-footer">
            <span>Created: ${createdDate}</span>
            <div class="task-actions">
                <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        </div>
    `;
    
    return taskDiv;
}

function showAuthSection() {
    authSection.classList.remove('hidden');
    taskSection.classList.add('hidden');
}

function showTaskSection() {
    authSection.classList.add('hidden');
    taskSection.classList.remove('hidden');
    usernameDisplay.textContent = `Welcome, ${currentUser}!`;
}

function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${type}`;
}

function clearMessage(elementId) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = '';
    messageEl.className = 'message';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions available globally for inline event handlers
window.toggleTaskComplete = toggleTaskComplete;
window.deleteTask = deleteTask;
