# 🎯 CCL Management System
## Complete Task Management & Cloud Storage Platform

A comprehensive web-based application for task management, cloud storage, progress tracking, and user administration with advanced features including dark mode, activity logging, and report generation.

---

## 🚀 Features Overview

### ✅ **User Authentication**
- Hardcoded credentials with three user roles (User, Admin, Student)
- Secure session management with localStorage
- Last login timestamp logging
- Automatic session restoration

### 📋 **Task Management**
- Create, edit, delete, and complete tasks
- Task priorities (Low, Medium, High)
- Real-time progress tracking
- Filter by status (All, Active, Completed, High Priority)
- Timestamps for all task operations

### ☁️ **Cloud Storage**
- File upload functionality with size limits
- Storage usage statistics (100MB limit)
- Download and delete files
- Storage percentage visualization
- File metadata (size, upload date, type)

### 📊 **Progress Tracking**
- Visual progress bar with percentage
- Task completion statistics
- User-specific task analytics
- Dashboard statistics cards

### 🔍 **Search & Filter**
- Global search across tasks and files
- Filter by type (Tasks/Files/Both)
- Real-time search results

### 📄 **Report Generation**
- Generate PDF reports (text format)
- Export to CSV format
- JSON data export
- Includes user statistics and detailed information
- One-click download

### 📈 **User Dashboard**
- Welcome message with current date
- Statistics cards (Total tasks, Completed, Pending, Storage)
- Progress visualization
- Quick access to all features

### ⚙️ **Admin Panel**
- User management table
- System-wide statistics
- Activity logs (last 20 entries)
- User task monitoring
- Role-based access control

### 🌙 **Dark Mode**
- Toggle dark/light theme
- Persistent theme preference
- Smooth transitions
- Full UI support

### ⏰ **Timestamps**
- Real-time clock display
- Formatted activity logs
- Task creation times
- File upload times
- Login/logout timestamps

---

## 🔐 Default Login Credentials

### User Account
- **Email:** `user@ccl.com`
- **Password:** `user123`
- **Role:** User

### Admin Account
- **Email:** `admin@ccl.com`
- **Password:** `admin123`
- **Role:** Admin (access to Admin Panel)

### Student Account
- **Email:** `student@ccl.com`
- **Password:** `student123`
- **Role:** Student

---

## 📂 Project Structure

```
cclproject/
├── index.html          # HTML structure (login + dashboard)
├── style.css           # Complete styling with dark mode
├── script.js           # All functionality (700+ lines)
├── package.json        # Project configuration
├── README.md          # This file
└── .dist/             # Build output (Vite)
```

---

## 🎨 Technical Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Storage:** Browser LocalStorage for persistence
- **Build Tool:** Vite (optional)
- **Version Management:** Git-ready

---

## 🎯 Key Components

### 1. **Authentication System**
- Email/password validation
- Hardcoded user database in `HARDCODED_USERS` object
- Session persistence
- Role-based access control

### 2. **Task Management Engine**
- Full CRUD operations
- Priority system
- Status tracking (completed/pending)
- User-specific task isolation

### 3. **Storage System**
- File metadata storage
- Size calculation
- Quota management (100MB)
- User-specific file storage

### 4. **Data Persistence**
- LocalStorage for:
  - Tasks: `ccl_tasks`
  - Files: `ccl_files`
  - User: `ccl_user`
  - Activity Logs: `ccl_logs`
  - Dark Mode: `ccl_dark_mode`

### 5. **UI Components**
- Responsive sidebar navigation
- Tab-based content switching
- Card-based layouts
- Interactive forms
- Real-time statistics

---

## 🔧 Main Functions

### Authentication
```javascript
handleLogin(event)         // Process login with credentials
handleLogout()            // Clear session and logout
showPage(pageName)        // Switch between login/dashboard
```

### Task Operations
```javascript
addNewTask()              // Create new task
toggleTaskComplete(id)    // Mark task complete/incomplete
deleteTask(id)            // Remove task
editTask(id)              // Modify task title
filterTasks(filter)       // Filter by status/priority
renderTasks()             // Display tasks
```

### Storage Operations
```javascript
uploadFile()              // Add files to storage
downloadFile(id)          // Download file
deleteFile(id)            // Remove file
updateStorageStats()      // Update usage
```

### Reports
```javascript
generatePDFReport()        // Generate text report
generateCSVReport()        // Export CSV data
generateJSONReport()       // Export JSON data
```

### Admin Functions
```javascript
loadAdminPanel()           // Load admin interface
renderAdminUsers()         // Show user table
renderAdminStats()         // Display system stats
renderActivityLogs()       // Show activity history
```

---

## 🎨 Dark Mode

Toggle dark mode using the 🌙 button in the sidebar header:
- Light theme: Bright, clean interface
- Dark theme: Easy on the eyes, modern appearance
- Persistent: Setting saved in localStorage

---

## 📱 Responsive Design

- **Desktop:** Full multi-column layout with sidebar
- **Tablet:** Adjusted grid and spacing
- **Mobile:** Stack layout, sidebar moves to top
- Breakpoint: 768px and below

---

## 💾 Data Storage

All data stored in browser's LocalStorage:

| Key | Description | Format |
|-----|-------------|--------|
| `ccl_tasks` | User tasks | JSON Array |
| `ccl_files` | Uploaded files | JSON Array |
| `ccl_user` | Current user | JSON Object |
| `ccl_logs` | Activity logs | JSON Array |
| `ccl_dark_mode` | Theme preference | Boolean |

---

## 🔒 Security Notes

- This is a **demo/educational application**
- Hardcoded credentials for demonstration purposes
- No backend authentication
- Data stored in browser (not encrypted)
- For production: Implement proper backend security

---

## 🚀 Getting Started

1. **Extract files** to your project directory
2. **Open `index.html`** in a web browser
3. **Login** with provided credentials
4. **Explore** all features

### Using Vite (Optional)
```bash
npm install
npm run dev
```

---

## 📋 Features Checklist

- [x] Hardcoded login credentials
- [x] User authentication with roles
- [x] Task management (CRUD)
- [x] Task priorities
- [x] Cloud storage with file management
- [x] Progress tracker
- [x] Search & filter functionality
- [x] Report generation (PDF/CSV/JSON)
- [x] Dark mode toggle
- [x] Timestamps throughout
- [x] Admin panel
- [x] Activity logging
- [x] User dashboard
- [x] Responsive design
- [x] Data persistence

---

## 🎯 Usage Guide

### Adding a Task
1. Go to **Tasks** tab
2. Enter task title
3. Select priority
4. Click **+ New Task**

### Uploading Files
1. Go to **Cloud Storage** tab
2. Click file input and select files
3. Click **Upload Files**
4. View storage usage percentage

### Generating Reports
1. Go to **Reports** tab
2. Click desired format (PDF/CSV/JSON)
3. File automatically downloads

### Searching
1. Go to **Search & Filter** tab
2. Type search query
3. Select filter type (All/Tasks/Files)
4. View results in real-time

### Admin Access
1. Login as **admin@ccl.com**
2. Access **Admin Panel** from sidebar
3. View users, stats, and activity logs

---

## 🐛 Troubleshooting

### Tasks not saving?
- Check browser's localStorage isn't disabled
- Clear cache and reload
- Use private/incognito mode

### Dark mode not persisting?
- Enable localStorage in browser settings
- Check browser privacy settings

### File upload failing?
- Ensure file size is under 100MB limit
- Check storage isn't full
- Try different file format

---

## 📞 Support

For issues or questions, refer to:
- Check browser console for errors (F12)
- Verify localStorage is enabled
- Try clearing browser cache
- Use different browser for testing

---

## 📝 License

This project is provided as-is for educational purposes.

---

## ✨ Version History

- **v1.0.0** - Initial release
  - Complete task management
  - Cloud storage
  - Admin panel
  - Dark mode
  - Report generation

---

## 🎓 Learning Resources

This application demonstrates:
- DOM manipulation with vanilla JavaScript
- LocalStorage API usage
- CSS custom properties (variables)
- Responsive design patterns
- Event handling
- Form validation
- Data persistence
- Role-based access control

---

**Happy Task Managing! 🚀**
#   T a s k - M a n a g e r - c l o u d - c o m p u t i n g -  
 #   T a s k - M a n a g e r - c l o u d - c o m p u t i n g -  
 