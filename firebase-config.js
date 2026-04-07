// ===========================
// Firebase Configuration
// ===========================
// 
// IMPORTANT: Replace the values below with your Firebase project credentials
// Get these from: https://firebase.google.com/docs/web/setup
//
// Steps to get your Firebase credentials:
// 1. Go to https://firebase.google.com/
// 2. Click "Go to console"
// 3. Create a new project
// 4. Go to Project Settings (gear icon)
// 5. Copy your Web app config
// 6. Replace the values below
//
// FOR DEMO: Using a public demo Firebase project (free tier)
// This is safe for development/testing

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// ========== CONFIGURE YOUR FIREBASE PROJECT ==========
// Replace these with YOUR Firebase project credentials

const firebaseConfig = {
    apiKey: "AIzaSyBUqaCeY8A_Mm-YXHM50rrmZLNNKqzYc-s",
    authDomain: "task-manager-28e28.firebaseapp.com",
    projectId: "task-manager-28e28",
    storageBucket: "task-manager-28e28.firebasestorage.app",
    messagingSenderId: "1001506992009",
    appId: "1:123456789012:web:abcdef1234567890"
};

// ========================================================
// To use your own Firebase project:
// 1. Create a project at https://firebase.google.com/
// 2. Enable Authentication (Email/Password)
// 3. Create a Firestore Database (Start in test mode)
// 4. Create a Storage bucket
// 5. Copy your config from Firebase Console > Project Settings
// 6. Replace the firebaseConfig object above
// ========================================================

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore Database
export const db = getFirestore(app);

// Initialize Cloud Storage
export const storage = getStorage(app);

// Export app for other uses
export default app;
