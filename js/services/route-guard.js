/* ==========================================================
SkillSwap V2
Route Guard (Protected Pages)
Version: 1.0
========================================================== */

import { auth } from "../firebase/firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const RouteGuard = {
  // Halaman yang WAJIB login
  protectedPages: [
    "workspace/index.html",
    "discover/index.html",
    "messages/index.html",
    "session/index.html",
    "profile/index.html",
    "settings/index.html",
    "identity/index.html"
  ],

  // Halaman yang redirect ke dashboard jika sudah login
  authPages: [
    "auth/login.html",
    "auth/register.html"
  ],

  // Halaman publik (tidak perlu redirect)
  publicPages: [
    "landing/index.html",
    "index.html"
  ],

  init() {
    const currentPath = window.location.pathname;
    const isProtected = this.protectedPages.some(page => currentPath.includes(page));
    const isAuthPage = this.authPages.some(page => currentPath.includes(page));
    const isPublicPage = this.publicPages.some(page => currentPath.includes(page));

    console.log('🔍 Route Guard:', {
      currentPath,
      isProtected,
      isAuthPage,
      isPublicPage
    });

    onAuthStateChanged(auth, (user) => {
      if (isProtected && !user) {
        console.log('🔒 Protected page - redirecting to login');
        window.location.href = '../auth/login.html';
      } else if (isAuthPage && user) {
        console.log('✅ Already logged in - redirecting to dashboard');
        window.location.href = '../workspace/index.html';
      }
      // Public pages (landing) tidak di-redirect
      if (isPublicPage) {
        console.log('🌐 Public page - no redirect needed');
      }
    });
  }
};

export default RouteGuard;