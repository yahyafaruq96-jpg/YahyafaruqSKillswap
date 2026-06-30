/* ==========================================================
SkillSwap V2
Logout Service
Version: 1.0
========================================================== */

import { signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../firebase/firebase-config.js";

const LogoutService = {
  init() {
    this.bindLogoutButton();
  },

  bindLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (!logoutBtn) {
      console.warn('️ Logout button not found');
      return;
    }

    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      
      if (confirm('Apakah Anda yakin ingin logout?')) {
        try {
          await signOut(auth);
          console.log('✅ Logged out successfully');
          window.location.href = '../../index.html';
        } catch (error) {
          console.error('Logout error:', error);
          alert('Gagal logout. Silakan coba lagi.');
        }
      }
    });
  }
};

export default LogoutService;