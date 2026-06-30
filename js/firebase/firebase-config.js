/* ==========================================================
SkillSwap V2
Firebase Configuration
Version: 2.0 (New Project: skill-swap-20dd2)
========================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAVYMw6ohNJYV4NBJaiiqH9OrhPiMFbxQk",
  authDomain: "skill-swap-20dd2.firebaseapp.com",
  projectId: "skill-swap-20dd2",
  storageBucket: "skill-swap-20dd2.firebasestorage.app",
  messagingSenderId: "602987410537",
  appId: "1:602987410537:web:f4158c5e3363bda485def8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);

console.log('✅ Firebase initialized successfully!');
console.log('📊 Project:', firebaseConfig.projectId);