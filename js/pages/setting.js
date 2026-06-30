/* ==========================================================
SkillSwap V2
Page: Settings Logic (FIXED - Firebase Integration)
Version: 2.0 (Real-time with Firebase)
========================================================== */

import { auth } from '../firebase/firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  updateDoc 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { 
  updatePassword, 
  EmailAuthProvider, 
  reauthenticateWithCredential,
  deleteUser 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const db = getFirestore();

const SettingsPage = {
  currentUser: null,
  currentUserId: null,
  userData: null,
  notificationSettings: {
    sessionReminders: true,
    newMessages: true,
    skillMatches: true,
    reviews: false,
    marketingEmails: false
  },
  privacySettings: {
    publicProfile: true,
    onlineStatus: true,
    trustScore: true,
    directMessages: true
  },

  init() {
    console.log('⚙️ Settings page initializing...');
    this.waitForAuth();
  },

  waitForAuth() {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        this.currentUser = user;
        this.currentUserId = user.uid;
        console.log('✅ User logged in:', this.currentUserId);
        await this.loadUserData();
        this.initSettingsNavigation();
        this.initToggleSwitches();
        this.initFormSubmissions();
        this.initSidebarNavigation();
        this.updateSidebarUI();
      } else {
        console.log('⚠️ No user logged in');
        window.location.href = '../auth/login.html';
      }
    });
  },

  async loadUserData() {
    try {
      this.showLoading(true);
      console.log('🔍 Loading user data from Firestore...');
      
      const userDoc = await getDoc(doc(db, 'users', this.currentUserId));
      
      if (userDoc.exists()) {
        this.userData = userDoc.data();
        console.log('✅ User data loaded:', this.userData);
        this.populateEditProfileForm();
        
        // Load notification settings if exists
        if (this.userData.notificationSettings) {
          this.notificationSettings = { ...this.notificationSettings, ...this.userData.notificationSettings };
        }
        
        // Load privacy settings if exists
        if (this.userData.privacySettings) {
          this.privacySettings = { ...this.privacySettings, ...this.userData.privacySettings };
        }
        
        this.updateToggleSwitches();
      } else {
        console.warn('⚠️ User document not found');
      }
      this.showLoading(false);
    } catch (error) {
      console.error('❌ Error loading user data:', error);
      this.showErrorMessage('Failed to load settings');
      this.showLoading(false);
    }
  },

  populateEditProfileForm() {
    if (!this.userData) return;
    
    console.log('📝 Populating edit profile form...');
    console.log('  Display Name:', this.userData.displayName);
    console.log('  Email:', this.currentUser?.email);
    
    document.getElementById('editFullName').value = this.userData.displayName || '';
    document.getElementById('editEmail').value = this.currentUser?.email || '';
    document.getElementById('editBio').value = this.userData.bio || '';
    document.getElementById('editLocation').value = this.userData.location || '';
    document.getElementById('editLanguages').value = this.userData.languages || 'English, Indonesian';
    document.getElementById('editAvailability').value = this.userData.availability || 'Weekends & Evenings';
  },

  updateSidebarUI() {
    const sidebarName = document.getElementById('sidebarName');
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarStatus = document.getElementById('sidebarStatus');
    
    if (sidebarName) {
      const name = this.userData?.displayName || this.currentUser?.displayName || 'User';
      sidebarName.textContent = name;
      console.log('  Sidebar name updated to:', name);
    }
    
    if (sidebarAvatar) {
      const name = this.userData?.displayName || this.currentUser?.displayName || 'User';
      const initials = this.getUserInitials(name);
      sidebarAvatar.textContent = initials;
    }
    
    if (sidebarStatus) {
      sidebarStatus.textContent = this.userData?.verified ? 'Trusted Member' : 'Member';
    }
  },

  getUserInitials(name) {
    if (!name) return '??';
    const parts = name.split(' ');
    return parts.length > 1 ? (parts[0][0] + parts[parts.length-1][0]).toUpperCase() : name.substring(0,2).toUpperCase();
  },

  // Settings Sidebar Navigation
  initSettingsNavigation() {
    const navItems = document.querySelectorAll('.settings-nav-item');
    const sections = document.querySelectorAll('.settings-section');

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const targetSection = item.dataset.section;

        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');

        sections.forEach(section => {
          section.classList.remove('active');
          if (section.id === targetSection) {
            section.classList.add('active');
          }
        });
      });
    });
  },

  // Toggle Switches
  initToggleSwitches() {
    document.querySelectorAll('.toggle-switch').forEach(toggle => {
      toggle.addEventListener('click', async () => {
        toggle.classList.toggle('active');
        const setting = toggle.dataset.setting;
        const isActive = toggle.classList.contains('active');
        
        console.log(`Toggle ${setting}: ${isActive}`);
        
        // Determine if it's notification or privacy setting
        if (this.notificationSettings.hasOwnProperty(setting)) {
          this.notificationSettings[setting] = isActive;
          await this.saveSettings('notificationSettings', this.notificationSettings);
        } else if (this.privacySettings.hasOwnProperty(setting)) {
          this.privacySettings[setting] = isActive;
          await this.saveSettings('privacySettings', this.privacySettings);
        }
      });
    });
  },

  updateToggleSwitches() {
    console.log('🔄 Updating toggle switches...');
    
    // Update notification toggles
    Object.entries(this.notificationSettings).forEach(([key, value]) => {
      const toggle = document.querySelector(`.toggle-switch[data-setting="${key}"]`);
      if (toggle) {
        toggle.classList.toggle('active', value);
        console.log(`  ${key}: ${value}`);
      }
    });
    
    // Update privacy toggles
    Object.entries(this.privacySettings).forEach(([key, value]) => {
      const toggle = document.querySelector(`.toggle-switch[data-setting="${key}"]`);
      if (toggle) {
        toggle.classList.toggle('active', value);
        console.log(`  ${key}: ${value}`);
      }
    });
  },

  async saveSettings(field, settings) {
    try {
      console.log(`💾 Saving ${field}...`);
      await updateDoc(doc(db, 'users', this.currentUserId), {
        [field]: settings,
        updatedAt: new Date().toISOString()
      });
      console.log(`✅ ${field} saved successfully`);
      this.showSuccessMessage('Settings updated successfully!');
    } catch (error) {
      console.error(`❌ Error saving ${field}:`, error);
      this.showErrorMessage('Failed to save settings');
    }
  },

  // Form Submissions
  initFormSubmissions() {
    // Save Profile Changes
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
      editProfileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.saveProfileChanges();
      });
    }

    // Change Password
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
      changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.changePassword();
      });
    }

    // Delete Account
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
      deleteAccountBtn.addEventListener('click', () => {
        this.confirmDeleteAccount();
      });
    }
  },

  async saveProfileChanges() {
    try {
      this.showLoading(true);
      console.log('💾 Saving profile changes...');
      
      const formData = {
        displayName: document.getElementById('editFullName').value.trim(),
        bio: document.getElementById('editBio').value.trim(),
        location: document.getElementById('editLocation').value.trim(),
        languages: document.getElementById('editLanguages').value.trim(),
        availability: document.getElementById('editAvailability').value,
        updatedAt: new Date().toISOString()
      };

      console.log('  Data to save:', formData);

      await updateDoc(doc(db, 'users', this.currentUserId), formData);
      
      // Update local data
      this.userData = { ...this.userData, ...formData };
      this.updateSidebarUI();
      
      console.log('✅ Profile saved successfully');
      this.showSuccessMessage('Profile updated successfully!');
    } catch (error) {
      console.error('❌ Error saving profile:', error);
      this.showErrorMessage('Failed to update profile');
    } finally {
      this.showLoading(false);
    }
  },

  async changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    console.log('🔑 Changing password...');

    // Validation
    if (newPassword.length < 6) {
      this.showErrorMessage('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      this.showErrorMessage('New passwords do not match');
      return;
    }

    if (!currentPassword) {
      this.showErrorMessage('Please enter your current password');
      return;
    }

    try {
      this.showLoading(true);
      
      // Re-authenticate user with current password
      const credential = EmailAuthProvider.credential(
        this.currentUser.email,
        currentPassword
      );
      
      console.log('🔐 Re-authenticating user...');
      await reauthenticateWithCredential(this.currentUser, credential);
      
      // Update password in Firebase Auth
      console.log(' Updating password...');
      await updatePassword(this.currentUser, newPassword);
      
      console.log('✅ Password changed successfully');
      this.showSuccessMessage('Password updated successfully!');
      
      // Clear form
      document.getElementById('currentPassword').value = '';
      document.getElementById('newPassword').value = '';
      document.getElementById('confirmPassword').value = '';
      
    } catch (error) {
      console.error('❌ Error changing password:', error);
      
      if (error.code === 'auth/wrong-password') {
        this.showErrorMessage('Current password is incorrect');
      } else if (error.code === 'auth/weak-password') {
        this.showErrorMessage('New password is too weak');
      } else if (error.code === 'auth/requires-recent-login') {
        this.showErrorMessage('Please login again to change password');
      } else {
        this.showErrorMessage('Failed to change password: ' + error.message);
      }
    } finally {
      this.showLoading(false);
    }
  },

  async confirmDeleteAccount() {
    const confirmed = confirm('⚠️ WARNING: This action cannot be undone!\n\nAre you absolutely sure you want to delete your account? All your data including sessions, messages, and profile will be permanently deleted.');
    
    if (!confirmed) return;
    
    const confirmText = prompt('Type "DELETE" to confirm account deletion:');
    if (confirmText !== 'DELETE') {
      this.showErrorMessage('Account deletion cancelled');
      return;
    }

    try {
      this.showLoading(true);
      console.log('🗑️ Deleting account...');
      
      // Mark as deleted in Firestore
      await updateDoc(doc(db, 'users', this.currentUserId), {
        deleted: true,
        deletedAt: new Date().toISOString()
      });
      
      // Delete user from Firebase Auth
      await deleteUser(this.currentUser);
      
      console.log('✅ Account deleted successfully');
      this.showSuccessMessage('Account deleted successfully');
      
      // Redirect to login
      setTimeout(() => {
        window.location.href = '../auth/login.html';
      }, 2000);
      
    } catch (error) {
      console.error('❌ Error deleting account:', error);
      this.showErrorMessage('Failed to delete account. Please try again.');
      this.showLoading(false);
    }
  },

  // Main Sidebar Navigation
  initSidebarNavigation() {
    document.querySelectorAll('.sidebar-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (item.getAttribute('href') === '#') {
          e.preventDefault();
        }
        document.querySelectorAll('.sidebar-item').forEach(menu => menu.classList.remove('active'));
        item.classList.add('active');
      });
    });
  },

  showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
      overlay.classList.toggle('show', show);
    }
  },

  showSuccessMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `<i class="las la-check-circle"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  showErrorMessage(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.innerHTML = `<i class="las la-exclamation-circle"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  SettingsPage.init();
});

export default SettingsPage;