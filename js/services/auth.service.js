/* ==========================================================
SkillSwap V2
Authentication Service (Firebase)
Version: 1.0
========================================================== */

import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import { 
  doc, 
  setDoc, 
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { auth, db } from "../firebase/firebase-config.js";

const AuthService = {
  // ============ REGISTER ============
  async register(email, password, fullName) {
    try {
      // 1. Buat user di Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // 2. Update display name
      await updateProfile(user, {
        displayName: fullName
      });
      
      // 3. Simpan data user ke Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: email,
        fullName: fullName,
        displayName: fullName,
        createdAt: serverTimestamp(),
        trustScore: 50,
        isVerified: false,
        sessionsCompleted: 0,
        rating: 0,
        partners: 0,
        skills: [],
        bio: "",
        location: ""
      });
      
      return { 
        success: true, 
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName
        }
      };
    } catch (error) {
      console.error("Register error:", error);
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  },

  // ============ LOGIN ============
  async login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Ambil data tambahan dari Firestore
      const userData = await this.getUserData(user.uid);
      
      return { 
        success: true, 
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          ...userData
        }
      };
    } catch (error) {
      console.error("Login error:", error);
      return { 
        success: false, 
        error: this.getErrorMessage(error.code) 
      };
    }
  },

  // ============ LOGOUT ============
  async logout() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // ============ GET CURRENT USER ============
  getCurrentUser() {
    return auth.currentUser;
  },

  // ============ LISTEN AUTH STATE ============
  onAuthStateChange(callback) {
    return onAuthStateChanged(auth, callback);
  },

  // ============ GET USER DATA FROM FIRESTORE ============
  async getUserData(uid) {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data();
      }
      return null;
    } catch (error) {
      console.error("Get user data error:", error);
      return null;
    }
  },

  // ============ ERROR MESSAGE HELPER ============
  getErrorMessage(code) {
    const messages = {
      "auth/email-already-in-use": "Email sudah terdaftar. Silakan login atau gunakan email lain.",
      "auth/invalid-email": "Format email tidak valid.",
      "auth/weak-password": "Password terlalu lemah. Minimal 6 karakter.",
      "auth/user-not-found": "Email tidak terdaftar.",
      "auth/wrong-password": "Password salah.",
      "auth/invalid-credential": "Email atau password salah.",
      "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti.",
      "auth/network-request-failed": "Koneksi internet bermasalah."
    };
    return messages[code] || "Terjadi kesalahan. Silakan coba lagi.";
  }
};

export default AuthService;