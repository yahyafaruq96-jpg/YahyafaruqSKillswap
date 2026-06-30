/* ==========================================================
SkillSwap V2
User Service (Firestore User Data)
Version: 1.1
========================================================== */

import { 
  doc, 
  getDoc, 
  setDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../firebase/firebase-config.js";

const UserService = {
  // Get user data
  async getUserData(userId) {
    try {
      console.log('🔍 Fetching user data for:', userId);
      
      if (!userId) {
        return { success: false, error: "User ID is required" };
      }
      
      const userRef = doc(db, "users", userId);
      const userSnap = await getDoc(userRef);
      
      console.log('📄 User snapshot exists:', userSnap.exists());
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        console.log('✅ User data found:', data);
        return { 
          success: true, 
          data: data
        };
      } else {
        console.warn('⚠️ User document not found in Firestore');
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      console.error("❌ Get user data error:", error);
      return { success: false, error: error.message };
    }
  },

  // Update user data
  async updateUserData(userId, data) {
    try {
      console.log('💾 Updating user data for:', userId);
      console.log('  Data:', data);
      
      if (!userId) {
        return { success: false, error: "User ID is required" };
      }
      
      const userRef = doc(db, "users", userId);
      
      // Check if document exists
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        // Update existing document
        await updateDoc(userRef, {
          ...data,
          updatedAt: serverTimestamp()
        });
        console.log('✅ User data updated');
      } else {
        // Create new document
        await setDoc(userRef, {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        console.log('✅ User data created');
      }
      
      return { success: true };
    } catch (error) {
      console.error("❌ Update user data error:", error);
      console.error('  Code:', error.code);
      console.error('  Message:', error.message);
      return { success: false, error: error.message };
    }
  },

  // Get all users (for chat partners)
  async getAllUsers(currentUserId) {
    try {
      console.log('🔍 Fetching all users (excluding:', currentUserId, ')');
      
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(usersRef);
      
      const users = [];
      snapshot.forEach(docSnap => {
        const userData = docSnap.data();
        // Exclude current user
        if (userData.uid !== currentUserId) {
          users.push({ id: docSnap.id, ...userData });
        }
      });
      
      console.log('✅ Found', users.length, 'users');
      return { success: true, data: users };
    } catch (error) {
      console.error("❌ Get all users error:", error);
      return { success: false, error: error.message };
    }
  },

  // Get user by UID
  async getUserByUid(uid) {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return { 
          success: true, 
          data: { id: userSnap.id, ...userSnap.data() }
        };
      } else {
        return { success: false, error: "User not found" };
      }
    } catch (error) {
      console.error("❌ Get user by UID error:", error);
      return { success: false, error: error.message };
    }
  },

  // Get user initials
  getUserInitials(displayName) {
    if (!displayName) return '??';
    const names = displayName.trim().split(' ');
    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  }
};

export default UserService;