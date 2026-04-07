// ===========================
// Firebase Services Module
// ===========================
// This module handles all Firebase operations

import { 
    auth, 
    db, 
    storage 
} from './firebase-config.js';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';

import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    serverTimestamp
} from 'firebase/firestore';

import {
    ref,
    uploadBytes,
    deleteObject,
    listAll,
    getBytes,
    getMetadata
} from 'firebase/storage';

// ===========================
// Authentication Services
// ===========================

export async function registerUser(email, password, fullname, role) {
    try {
        // Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save user profile to Firestore
        await addDoc(collection(db, 'users'), {
            uid: user.uid,
            email: email,
            name: fullname,
            role: role,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });

        return { success: true, user: user };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: error.message };
    }
}

export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

export async function logoutUser() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, error: error.message };
    }
}

export function onAuthChange(callback) {
    return onAuthStateChanged(auth, callback);
}

// ===========================
// Task Services (Firestore)
// ===========================

export async function addTask(userId, title, priority) {
    try {
        const docRef = await addDoc(collection(db, 'tasks'), {
            userId: userId,
            title: title,
            priority: priority,
            completed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Add task error:', error);
        return { success: false, error: error.message };
    }
}

export async function getUserTasks(userId) {
    try {
        const q = query(collection(db, 'tasks'), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        
        const tasks = [];
        querySnapshot.forEach((doc) => {
            tasks.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, tasks: tasks };
    } catch (error) {
        console.error('Get tasks error:', error);
        return { success: false, error: error.message };
    }
}

export async function updateTask(taskId, updates) {
    try {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, {
            ...updates,
            updatedAt: serverTimestamp()
        });
        return { success: true };
    } catch (error) {
        console.error('Update task error:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteTask(taskId) {
    try {
        await deleteDoc(doc(db, 'tasks', taskId));
        return { success: true };
    } catch (error) {
        console.error('Delete task error:', error);
        return { success: false, error: error.message };
    }
}

// ===========================
// File Services (Cloud Storage)
// ===========================

export async function uploadFile(userId, file) {
    try {
        const fileName = `${userId}/${Date.now()}_${file.name}`;
        const fileRef = ref(storage, `files/${fileName}`);
        
        const snapshot = await uploadBytes(fileRef, file);
        
        // Save file metadata to Firestore
        await addDoc(collection(db, 'files'), {
            userId: userId,
            filename: file.name,
            storagePath: fileName,
            size: file.size,
            type: file.type,
            uploadedAt: serverTimestamp()
        });

        return { success: true, path: fileName };
    } catch (error) {
        console.error('Upload file error:', error);
        return { success: false, error: error.message };
    }
}

export async function getUserFiles(userId) {
    try {
        const q = query(collection(db, 'files'), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        
        const files = [];
        querySnapshot.forEach((doc) => {
            files.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, files: files };
    } catch (error) {
        console.error('Get files error:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteFile(fileId, storagePath) {
    try {
        // Delete from Cloud Storage
        const fileRef = ref(storage, `files/${storagePath}`);
        await deleteObject(fileRef);
        
        // Delete metadata from Firestore
        await deleteDoc(doc(db, 'files', fileId));
        
        return { success: true };
    } catch (error) {
        console.error('Delete file error:', error);
        return { success: false, error: error.message };
    }
}

// ===========================
// Activity Log Services
// ===========================

export async function addActivityLog(userId, message) {
    try {
        await addDoc(collection(db, 'activityLogs'), {
            userId: userId,
            message: message,
            timestamp: serverTimestamp()
        });
        return { success: true };
    } catch (error) {
        console.error('Add activity log error:', error);
        return { success: false, error: error.message };
    }
}

export async function getUserActivityLogs(userId) {
    try {
        const q = query(
            collection(db, 'activityLogs'), 
            where('userId', '==', userId)
        );
        const querySnapshot = await getDocs(q);
        
        const logs = [];
        querySnapshot.forEach((doc) => {
            logs.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, logs: logs };
    } catch (error) {
        console.error('Get activity logs error:', error);
        return { success: false, error: error.message };
    }
}

// ===========================
// User Services
// ===========================

export async function getUserProfile(userId) {
    try {
        const q = query(collection(db, 'users'), where('uid', '==', userId));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            return { success: false, error: 'User profile not found' };
        }
        
        let userProfile = null;
        querySnapshot.forEach((doc) => {
            userProfile = { id: doc.id, ...doc.data() };
        });
        
        return { success: true, user: userProfile };
    } catch (error) {
        console.error('Get user profile error:', error);
        return { success: false, error: error.message };
    }
}

export async function getAllUsers() {
    try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        
        const users = [];
        querySnapshot.forEach((doc) => {
            users.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return { success: true, users: users };
    } catch (error) {
        console.error('Get all users error:', error);
        return { success: false, error: error.message };
    }
}
