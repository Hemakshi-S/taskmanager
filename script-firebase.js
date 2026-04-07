// ===========================
// Firebase Integration
// ===========================
import { 
    auth, db, storage 
} from './firebase-config.js';

import {
    loginUser,
    registerUser,
    logoutUser,
    onAuthChange,
    addTask,
    getUserTasks,
    updateTask,
    deleteTask,
    uploadFile,
    getUserFiles,
    deleteFile,
    addActivityLog,
    getUserActivityLogs,
    getUserProfile,
    getAllUsers
} from './firebase-services.js';

// ===========================
// Global Constants & Config
// ===========================

const HARDCODED_USERS = {
    'user@ccl.com': { password: 'user123', role: 'user', name: 'John Doe' },
    'admin@ccl.com': { password: 'admin123', role: 'admin', name: 'Admin User' },
    'student@ccl.com': { password: 'student123', role: 'student', name: 'Jane Student' }
};

const STORAGE_KEYS = {
    TASKS: 'ccl_tasks',
    FILES: 'ccl_files',
    USER: 'ccl_user',
    LOGS: 'ccl_logs',
    DARK_MODE: 'ccl_dark_mode',
    REGISTERED_USERS: 'ccl_registered_users'
};

const MAX_STORAGE = 100; // MB
let currentUser = null;
let allTasks = [];
let allFiles = [];
let activityLogs = [];
let filteredTasks = [];
let useFirebase = false; // Will be set based on Firebase availability

// ===========================
// Initialization
// ===========================

window.addEventListener('load', () => {
    initializePage();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    loadDarkModeSetting();
    checkFirebaseConfig();
});

function checkFirebaseConfig() {
    // Check if Firebase is properly configured
    if (auth && db && storage) {
        useFirebase = true;
        console.log('✅ Firebase connected');
        
        // Listen to auth state changes
        onAuthChange((user) => {
            if (user) {
                console.log('User authenticated:', user.email);
                currentUser = {
                    uid: user.uid,
                    email: user.email,
                    name: user.displayName || user.email,
                    role: 'user',
                    loginTime: getCurrentTimestamp()
                };
                localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
                loadAllData();
                showPage('dashboard');
                updateDashboard();
            } else {
                console.log('User logged out');
                currentUser = null;
                localStorage.removeItem(STORAGE_KEYS.USER);
                showPage('login');
            }
        });
    } else {
        useFirebase = false;
        console.warn('⚠️ Firebase config missing. Using localStorage.');
    }
}

function initializePage() {
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    
    if (savedUser && useFirebase) {
        currentUser = JSON.parse(savedUser);
        loadAllData();
        
        // Show admin nav if admin
        if (currentUser.role === 'admin') {
            document.getElementById('adminNavItem').style.display = 'block';
        }
        
        showPage('dashboard');
        updateDashboard();
    } else if (savedUser && !useFirebase) {
        // Fallback to localStorage if Firebase not available
        currentUser = JSON.parse(savedUser);
        loadAllData();
        
        if (currentUser.role === 'admin') {
            document.getElementById('adminNavItem').style.display = 'block';
        }
        
        showPage('dashboard');
        updateDashboard();
    } else {
        showPage('login');
    }
}

// ===========================
// Date & Time Functions
// ===========================

function getCurrentTimestamp() {
    return new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
}

function updateCurrentTime() {
    const currentTimeEl = document.getElementById('currentTime');
    if (currentTimeEl) {
        currentTimeEl.textContent = new Date().toLocaleTimeString();
    }

    const welcomeTimeEl = document.getElementById('welcomeTime');
    if (welcomeTimeEl) {
        welcomeTimeEl.textContent = `Today: ${new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        })}`;
    }
}

// ===========================
// Authentication Functions
// ===========================

async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    try {
        if (useFirebase) {
            // Use Firebase Auth
            const firebaseUser = await loginUser(email, password);
            currentUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                name: firebaseUser.displayName || email,
                role: 'user',
                loginTime: getCurrentTimestamp()
            };
        } else {
            // Fallback to localStorage
            const allUsers = getAllUsersLocal();

            if (!allUsers[email]) {
                alert('❌ Email not found');
                return;
            }

            if (allUsers[email].password !== password) {
                alert('❌ Incorrect password');
                return;
            }

            currentUser = {
                email,
                name: allUsers[email].name,
                role: allUsers[email].role,
                loginTime: getCurrentTimestamp()
            };
        }

        // Save user to localStorage
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));

        // Log activity
        await addActivityLogLocal(`${currentUser.email} logged in as ${currentUser.role}`);

        // Load user data
        await loadAllData();

        // Update UI
        updateDashboard();

        // Clear form
        document.getElementById('loginForm').reset();

        // Show admin nav if admin
        if (currentUser.role === 'admin') {
            document.getElementById('adminNavItem').style.display = 'block';
        }

        // Navigate to dashboard
        showPage('dashboard');
    } catch (error) {
        console.error('Login error:', error);
        alert(`❌ Login failed: ${error.message}`);
    }
}

async function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            await addActivityLogLocal(`${currentUser.email} logged out`);
            saveAllData();
            
            if (useFirebase) {
                await logoutUser();
            }
            
            localStorage.removeItem(STORAGE_KEYS.USER);
            currentUser = null;
            resetDashboard();
            showPage('login');
        } catch (error) {
            console.error('Logout error:', error);
            alert('Logout failed');
        }
    }
}

function showPage(pageName) {
    const loginPage = document.getElementById('loginPage');
    const dashboardPage = document.getElementById('dashboardPage');
    const signupPage = document.getElementById('signupPage');
    
    // Remove active class from all
    loginPage.classList.remove('active');
    dashboardPage.classList.remove('active');
    signupPage.classList.remove('active');

    // Add active class to the selected page
    if (pageName === 'login') {
        loginPage.classList.add('active');
    } else if (pageName === 'dashboard') {
        dashboardPage.classList.add('active');
    } else if (pageName === 'signup') {
        signupPage.classList.add('active');
    }
}

function switchAuthPage(page) {
    if (page === 'login') {
        showPage('login');
        document.getElementById('signupForm').reset();
    } else if (page === 'signup') {
        showPage('signup');
        document.getElementById('loginForm').reset();
    }
}

async function handleSignup(event) {
    event.preventDefault();

    const fullname = document.getElementById('fullname').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value.trim();
    const role = document.getElementById('userRole').value;

    // Validation
    if (!fullname) {
        alert('❌ Please enter your full name');
        return;
    }

    if (!email || !email.includes('@')) {
        alert('❌ Please enter a valid email');
        return;
    }

    if (password.length < 6) {
        alert('❌ Password must be at least 6 characters');
        return;
    }

    if (password !== confirmPassword) {
        alert('❌ Passwords do not match');
        return;
    }

    if (!role) {
        alert('❌ Please select a user role');
        return;
    }

    try {
        // Check if email already exists
        const allUsers = getAllUsersLocal();
        if (allUsers[email]) {
            alert('❌ Email already registered');
            return;
        }

        if (useFirebase) {
            // Use Firebase Auth
            await registerUser(email, password, fullname, role);
        } else {
            // Fallback to localStorage
            const newUser = {
                password: password,
                role: role,
                name: fullname
            };

            allUsers[email] = newUser;
            localStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(allUsers));
        }

        // Success message
        alert('✅ Account created successfully! Please login with your credentials.');

        // Clear form and switch to login
        document.getElementById('signupForm').reset();
        switchAuthPage('login');
    } catch (error) {
        console.error('Signup error:', error);
        alert(`❌ Signup failed: ${error.message}`);
    }
}

function getAllUsersLocal() {
    const registered = localStorage.getItem(STORAGE_KEYS.REGISTERED_USERS);
    const registeredUsers = registered ? JSON.parse(registered) : {};
    return { ...HARDCODED_USERS, ...registeredUsers };
}

// ===========================
// Task Management
// ===========================

async function addNewTask() {
    const taskInput = document.getElementById('taskInput');
    const priority = document.getElementById('taskPriority').value;
    const title = taskInput.value.trim();

    if (!title) {
        alert('Please enter a task title');
        return;
    }

    try {
        if (useFirebase) {
            // Use Firebase
            await addTask(currentUser.uid, title, priority);
        } else {
            // Use localStorage
            const task = {
                id: Date.now(),
                title,
                priority,
                completed: false,
                createdAt: getCurrentTimestamp(),
                userId: currentUser.email
            };

            allTasks.push(task);
            saveAllData();
        }

        await addActivityLogLocal(`Created task: ${title}`);
        
        taskInput.value = '';
        taskInput.focus();
        
        await loadAllData();
        renderTasks();
        updateDashboardStats();
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task');
    }
}

async function toggleTaskComplete(taskId) {
    try {
        if (useFirebase) {
            const task = allTasks.find(t => t.id === taskId);
            if (task) {
                await updateTask(taskId, { completed: !task.completed });
                await addActivityLogLocal(`${!task.completed ? 'Completed' : 'Reopened'} task: ${task.title}`);
            }
        } else {
            const task = allTasks.find(t => t.id === taskId);
            if (task && task.userId === currentUser.email) {
                task.completed = !task.completed;
                saveAllData();
                await addActivityLogLocal(`${task.completed ? 'Completed' : 'Reopened'} task: ${task.title}`);
            }
        }

        await loadAllData();
        renderTasks();
        updateDashboardStats();
    } catch (error) {
        console.error('Error toggling task:', error);
    }
}

async function deleteTask(taskId) {
    try {
        const task = allTasks.find(t => t.id === taskId);
        if (!task) return;

        if (useFirebase || task.userId === currentUser.email) {
            if (confirm('Delete this task?')) {
                if (useFirebase) {
                    await deleteTask(taskId);
                } else {
                    allTasks = allTasks.filter(t => t.id !== taskId);
                    saveAllData();
                }

                await addActivityLogLocal(`Deleted task: ${task.title}`);
                await loadAllData();
                renderTasks();
                updateDashboardStats();
            }
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task');
    }
}

function editTask(taskId) {
    const task = allTasks.find(t => t.id === taskId);
    if (task && (useFirebase || task.userId === currentUser.email)) {
        const newTitle = prompt('Edit task:', task.title);
        if (newTitle && newTitle.trim()) {
            task.title = newTitle.trim();
            saveAllData();
            addActivityLogLocal(`Edited task: ${newTitle}`);
            renderTasks();
        }
    }
}

function filterTasks(filter) {
    const userTasks = allTasks.filter(t => useFirebase || t.userId === currentUser.email);

    switch(filter) {
        case 'active':
            filteredTasks = userTasks.filter(t => !t.completed);
            break;
        case 'completed':
            filteredTasks = userTasks.filter(t => t.completed);
            break;
        case 'high':
            filteredTasks = userTasks.filter(t => t.priority === 'High');
            break;
        default:
            filteredTasks = userTasks;
    }

    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderTasks();
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const noTasksMsg = document.getElementById('noTasksMsg');

    if (!tasksList) return;

    tasksList.innerHTML = '';

    const userTasks = filteredTasks.length > 0 ? filteredTasks : 
                      allTasks.filter(t => useFirebase || t.userId === currentUser.email);

    if (userTasks.length === 0) {
        noTasksMsg.style.display = 'block';
        return;
    }

    noTasksMsg.style.display = 'none';

    userTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority === 'High' ? 'high-priority' : ''}`;
        taskEl.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                   onchange="toggleTaskComplete('${task.id}')">
            <div class="task-content">
                <p class="task-title">${escapeHtml(task.title)}</p>
                <div class="task-meta">
                    <span class="task-priority priority-${task.priority}">${task.priority}</span>
                    <span>📅 ${task.createdAt}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-btn task-edit" onclick="editTask('${task.id}')">Edit</button>
                <button class="task-btn task-delete" onclick="deleteTask('${task.id}')">Delete</button>
            </div>
        `;
        tasksList.appendChild(taskEl);
    });
}

// ===========================
// File/Storage Management
// ===========================

async function uploadFileHandler() {
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;

    if (files.length === 0) {
        alert('Please select a file');
        return;
    }

    try {
        for (let file of files) {
            // Check storage limit
            const totalSize = allFiles.reduce((sum, f) => sum + f.size, 0);
            if (totalSize + file.size > MAX_STORAGE * 1024 * 1024) {
                alert('❌ Storage limit exceeded');
                continue;
            }

            if (useFirebase) {
                // Use Firebase
                await uploadFile(currentUser.uid, file);
            } else {
                // Use localStorage
                const fileObj = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    uploadedAt: getCurrentTimestamp(),
                    userId: currentUser.email
                };

                allFiles.push(fileObj);
                saveAllData();
            }

            await addActivityLogLocal(`Uploaded file: ${file.name}`);
        }

        await loadAllData();
        fileInput.value = '';
        renderFiles();
        updateStorageStats();
    } catch (error) {
        console.error('Error uploading file:', error);
        alert('Failed to upload file');
    }
}

function downloadFile(fileId) {
    const file = allFiles.find(f => f.id === fileId);
    if (file) {
        alert(`📥 Downloading: ${file.name}\n\nThis is a demo. In production, actual file download would occur.`);
        addActivityLogLocal(`Downloaded file: ${file.name}`);
        saveAllData();
    }
}

async function deleteFileHandler(fileId) {
    try {
        const file = allFiles.find(f => f.id === fileId);
        if (file && (useFirebase || file.userId === currentUser.email)) {
            if (confirm('Delete this file?')) {
                if (useFirebase) {
                    await deleteFile(fileId, `files/${currentUser.uid}/${file.name}`);
                } else {
                    allFiles = allFiles.filter(f => f.id !== fileId);
                    saveAllData();
                }

                await addActivityLogLocal(`Deleted file: ${file.name}`);
                await loadAllData();
                renderFiles();
                updateStorageStats();
            }
        }
    } catch (error) {
        console.error('Error deleting file:', error);
        alert('Failed to delete file');
    }
}

function renderFiles() {
    const filesList = document.getElementById('filesList');
    const noFilesMsg = document.getElementById('noFilesMsg');

    if (!filesList) return;

    filesList.innerHTML = '';

    const userFiles = allFiles.filter(f => useFirebase || f.userId === currentUser.email);

    if (userFiles.length === 0) {
        noFilesMsg.style.display = 'block';
        return;
    }

    noFilesMsg.style.display = 'none';

    userFiles.forEach(file => {
        const fileEl = document.createElement('div');
        fileEl.className = 'file-item';
        fileEl.innerHTML = `
            <div>
                <div class="file-name">📄 ${escapeHtml(file.name)}</div>
                <div class="file-size">${formatFileSize(file.size)} • ${file.uploadedAt}</div>
            </div>
            <div class="task-actions">
                <button class="file-download" onclick="downloadFile('${file.id}')">Download</button>
                <button class="task-btn task-delete" onclick="deleteFileHandler('${file.id}')">Delete</button>
            </div>
        `;
        filesList.appendChild(fileEl);
    });
}

function updateStorageStats() {
    const userFiles = allFiles.filter(f => useFirebase || f.userId === currentUser.email);
    const totalSize = userFiles.reduce((sum, f) => sum + f.size, 0);
    const percentage = Math.round((totalSize / (MAX_STORAGE * 1024 * 1024)) * 100);

    const storagePercent = document.getElementById('storagePercent');
    const storageFill = document.getElementById('storageFill');

    if (storagePercent) storagePercent.textContent = percentage + '%';
    if (storageFill) storageFill.style.width = percentage + '%';

    const usedEl = document.getElementById('storageUsed');
    if (usedEl) usedEl.textContent = percentage + '%';
}

// ===========================
// Progress & Statistics
// ===========================

function updateDashboardStats() {
    const userTasks = allTasks.filter(t => useFirebase || t.userId === currentUser.email);
    const completed = userTasks.filter(t => t.completed).length;
    const total = userTasks.length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Update stats
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const pendingTasksEl = document.getElementById('pendingTasks');
    const progressFillEl = document.getElementById('mainProgressFill');
    const progressTextEl = document.getElementById('progressText');

    if (totalTasksEl) totalTasksEl.textContent = total;
    if (completedTasksEl) completedTasksEl.textContent = completed;
    if (pendingTasksEl) pendingTasksEl.textContent = pending;
    if (progressFillEl) progressFillEl.style.width = percentage + '%';
    if (progressTextEl) progressTextEl.textContent = `${completed} / ${total} tasks completed (${percentage}%)`;
}

function updateDashboard() {
    const userNameEl = document.getElementById('userName');
    const userEmailEl = document.getElementById('userEmail');
    const userRoleEl = document.getElementById('userRole');
    const lastLoginEl = document.getElementById('lastLogin');

    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (userEmailEl) userEmailEl.textContent = currentUser.email;
    if (userRoleEl) userRoleEl.textContent = currentUser.role.toUpperCase();
    if (lastLoginEl) lastLoginEl.textContent = `Last login: ${currentUser.loginTime}`;

    updateDashboardStats();
    updateStorageStats();
    renderTasks();
    renderFiles();
}

function resetDashboard() {
    document.getElementById('userName').textContent = 'User';
    document.getElementById('userEmail').textContent = 'email@ccl.com';
    document.getElementById('userRole').textContent = 'User';
}

// ===========================
// Search Functionality
// ===========================

function performSearch() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filterType = document.getElementById('searchFilter').value;
    const resultsContainer = document.getElementById('searchResults');

    if (!query) {
        resultsContainer.innerHTML = '';
        return;
    }

    let results = [];

    // Search tasks
    if (filterType !== 'files') {
        const matchingTasks = allTasks.filter(t => 
            (useFirebase || t.userId === currentUser.email) && 
            t.title.toLowerCase().includes(query)
        );
        results.push(...matchingTasks.map(t => ({
            type: 'task',
            title: t.title,
            description: `Priority: ${t.priority} | ${t.createdAt}`,
            id: t.id
        })));
    }

    // Search files
    if (filterType !== 'tasks') {
        const matchingFiles = allFiles.filter(f =>
            (useFirebase || f.userId === currentUser.email) &&
            f.name.toLowerCase().includes(query)
        );
        results.push(...matchingFiles.map(f => ({
            type: 'file',
            title: f.name,
            description: `${formatFileSize(f.size)} | ${f.uploadedAt}`,
            id: f.id
        })));
    }

    // Render results
    resultsContainer.innerHTML = results.length === 0 
        ? '<p class="empty-message">No results found</p>'
        : results.map(r => `
            <div class="search-result-item">
                <h4>${r.type === 'task' ? '✓' : '📄'} ${escapeHtml(r.title)}</h4>
                <p>${r.description}</p>
            </div>
        `).join('');
}

// ===========================
// Report Generation
// ===========================

function generatePDFReport() {
    const userTasks = allTasks.filter(t => useFirebase || t.userId === currentUser.email);
    const userFiles = allFiles.filter(f => useFirebase || f.userId === currentUser.email);
    const completed = userTasks.filter(t => t.completed).length;

    const content = `
CCL Management System - Report
Generated: ${new Date().toLocaleString()}
User: ${currentUser.name} (${currentUser.email})
Role: ${currentUser.role}

TASK SUMMARY
============
Total Tasks: ${userTasks.length}
Completed: ${completed}
Pending: ${userTasks.length - completed}
Completion Rate: ${userTasks.length === 0 ? 0 : Math.round((completed/userTasks.length)*100)}%

TASK DETAILS
============
${userTasks.map(t => `- [${t.completed ? 'X' : ' '}] ${t.title} (${t.priority}) - ${t.createdAt}`).join('\n')}

FILE STORAGE
============
Total Files: ${userFiles.length}
Storage Used: ${formatFileSize(userFiles.reduce((s, f) => s + f.size, 0))} / ${MAX_STORAGE}MB

FILE DETAILS
============
${userFiles.map(f => `- ${f.name} (${formatFileSize(f.size)}) - ${f.uploadedAt}`).join('\n')}
    `;

    downloadReport(content, `CCL_Report_${new Date().getTime()}.txt`, 'text/plain');
    addActivityLogLocal('Generated PDF report');
}

function generateCSVReport() {
    const userTasks = allTasks.filter(t => useFirebase || t.userId === currentUser.email);
    const headers = 'Title,Priority,Status,Created Date\n';
    const rows = userTasks.map(t => 
        `"${t.title}","${t.priority}","${t.completed ? 'Completed' : 'Pending'}","${t.createdAt}"`
    ).join('\n');

    const csv = headers + rows;
    downloadReport(csv, `CCL_Tasks_${new Date().getTime()}.csv`, 'text/csv');
    addActivityLogLocal('Generated CSV report');
}

function generateJSONReport() {
    const userTasks = allTasks.filter(t => useFirebase || t.userId === currentUser.email);
    const userFiles = allFiles.filter(f => useFirebase || f.userId === currentUser.email);
    
    const data = {
        user: currentUser,
        generatedAt: new Date().toISOString(),
        tasks: userTasks,
        files: userFiles,
        statistics: {
            totalTasks: userTasks.length,
            completedTasks: userTasks.filter(t => t.completed).length,
            totalFiles: userFiles.length,
            storageUsed: formatFileSize(userFiles.reduce((s, f) => s + f.size, 0))
        }
    };

    const json = JSON.stringify(data, null, 2);
    downloadReport(json, `CCL_Data_${new Date().getTime()}.json`, 'application/json');
    addActivityLogLocal('Generated JSON report');
}

function downloadReport(content, filename, mimeType) {
    const element = document.createElement('a');
    element.setAttribute('href', `data:${mimeType};charset=utf-8,` + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// ===========================
// Admin Panel Functions
// ===========================

function loadAdminPanel() {
    if (currentUser.role !== 'admin') {
        alert('Access denied');
        return;
    }

    renderAdminUsers();
    renderAdminStats();
    renderActivityLogs();
}

function renderAdminUsers() {
    const tableBody = document.getElementById('usersTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    // Get all users
    const allUsersObj = getAllUsersLocal();

    // Get all unique users from tasks
    const userEmails = [...new Set(allTasks.map(t => useFirebase ? t.userId : t.userId))];

    userEmails.forEach(email => {
        const userTasks = allTasks.filter(t => useFirebase ? t.userId === email : t.userId === email);

        const row = tableBody.insertRow();
        row.innerHTML = `
            <td>${email}</td>
            <td>${allUsersObj[email]?.role || 'unknown'}</td>
            <td>${userTasks.length}</td>
            <td>${userTasks.length > 0 ? userTasks[userTasks.length - 1].createdAt : 'N/A'}</td>
            <td><button class="task-btn" onclick="alert('User details for ${email}')">View</button></td>
        `;
    });
}

function renderAdminStats() {
    const statsContainer = document.getElementById('adminStats');
    if (!statsContainer) return;

    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(t => t.completed).length;
    const totalFiles = allFiles.length;
    const HARDCODED_USERS_COUNT = Object.keys(HARDCODED_USERS).length;
    const activeUsers = new Set(allTasks.map(t => useFirebase ? t.userId : t.userId)).size;

    statsContainer.innerHTML = `
        <div class="admin-stat-card">
            <h3>📋 Total Tasks</h3>
            <div class="value">${totalTasks}</div>
        </div>
        <div class="admin-stat-card">
            <h3>✅ Completed</h3>
            <div class="value">${completedTasks}</div>
        </div>
        <div class="admin-stat-card">
            <h3>☁️ Files</h3>
            <div class="value">${totalFiles}</div>
        </div>
        <div class="admin-stat-card">
            <h3>👥 Active Users</h3>
            <div class="value">${activeUsers}</div>
        </div>
    `;
}

function renderActivityLogs() {
    const logsContainer = document.getElementById('activityLogs');
    if (!logsContainer) return;

    logsContainer.innerHTML = activityLogs
        .slice(-20)
        .reverse()
        .map(log => `
            <div class="log-entry">
                <span class="log-time">${log.time}</span> - ${escapeHtml(log.message)}
            </div>
        `).join('');
}

// ===========================
// Dark Mode Toggle
// ===========================

function toggleDarkMode() {
    const html = document.documentElement;
    const isDarkMode = html.classList.toggle('dark-mode');
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, isDarkMode);
}

function loadDarkModeSetting() {
    const isDarkMode = localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true';
    if (isDarkMode) {
        document.documentElement.classList.add('dark-mode');
    }
}

// ===========================
// Dashboard Tab Switching
// ===========================

function switchDashboardTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected tab
    const tabEl = document.getElementById(tabName + 'Tab');
    if (tabEl) {
        tabEl.classList.add('active');
    }

    // Update nav items
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        tasks: 'Task Management',
        storage: 'Cloud Storage',
        progress: 'Progress Tracker',
        search: 'Search & Filter',
        reports: 'Reports',
        admin: 'Admin Panel'
    };

    document.getElementById('pageTitle').textContent = titles[tabName] || 'Dashboard';

    // Load specific tab data
    if (tabName === 'admin') {
        loadAdminPanel();
    }
}

// ===========================
// Activity Logging
// ===========================

async function addActivityLogLocal(message) {
    try {
        if (useFirebase) {
            // Use Firebase
            await addActivityLog(currentUser.uid, message);
        }
        
        const logEntry = {
            time: getCurrentTimestamp(),
            message: message,
            user: currentUser?.email || 'Unknown'
        };
        activityLogs.push(logEntry);
        localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(activityLogs));
    } catch (error) {
        console.error('Error adding activity log:', error);
    }
}

// ===========================
// Data Persistence
// ===========================

function saveAllData() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
    localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(allFiles));
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(activityLogs));
}

async function loadAllData() {
    try {
        if (useFirebase) {
            // Load from Firebase
            const tasks = await getUserTasks(currentUser.uid);
            allTasks = tasks || [];
            const files = await getUserFiles(currentUser.uid);
            allFiles = files || [];
            const logs = await getUserActivityLogs(currentUser.uid);
            activityLogs = logs || [];
        } else {
            // Load from localStorage
            allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
            allFiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.FILES)) || [];
            activityLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS)) || [];
        }
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to localStorage
        allTasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];
        allFiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.FILES)) || [];
        activityLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS)) || [];
    }
}

// ===========================
// Utility Functions
// ===========================

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export functions for global access
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;
window.showPage = showPage;
window.switchAuthPage = switchAuthPage;
window.handleSignup = handleSignup;
window.addNewTask = addNewTask;
window.toggleTaskComplete = toggleTaskComplete;
window.deleteTask = deleteTask;
window.editTask = editTask;
window.filterTasks = filterTasks;
window.uploadFileHandler = uploadFileHandler;
window.downloadFile = downloadFile;
window.deleteFileHandler = deleteFileHandler;
window.performSearch = performSearch;
window.generatePDFReport = generatePDFReport;
window.generateCSVReport = generateCSVReport;
window.generateJSONReport = generateJSONReport;
window.switchDashboardTab = switchDashboardTab;
window.toggleDarkMode = toggleDarkMode;
window.loadAdminPanel = loadAdminPanel;
