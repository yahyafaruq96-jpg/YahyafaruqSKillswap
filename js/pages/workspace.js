/* ==========================================================
SkillSwap V2
Page: Workspace / Dashboard
Version: 3.1 (Fixed Icons + User Data Loading)
========================================================== */

import { auth } from '../firebase/firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import UserService from '../services/user.service.js';
import PostsService from '../services/posts.service.js';

const WorkspacePage = {
  userData: null,
  currentUserId: null,
  authUnsubscribe: null,
  postsUnsubscribe: null,

  init() {
    console.log('🚀 WorkspacePage initializing...');
    this.initSidebarNavigation();
    this.initWidgetTilt();
    this.initSearchBar();
    this.initNotificationBtn();
    this.initTopbarSpotlight();
    
    // Wait for auth state before loading data
    this.waitForAuth();
  },

  // Wait for Firebase Auth to be ready
  waitForAuth() {
    console.log('⏳ Waiting for auth state...');
    
    this.authUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('✅ Auth ready! User:', user.uid);
        this.currentUserId = user.uid;
        this.loadUserData(user.uid);
        this.loadDashboardData();
      } else {
        console.warn('⚠️ No user logged in, redirecting to login...');
        window.location.href = '../auth/login.html';
      }
    });
  },

  // Load user data from Firestore
  async loadUserData(userId) {
    console.log(' Loading user data for workspace:', userId);
    
    try {
      const result = await UserService.getUserData(userId);
      if (result.success && result.data) {
        this.userData = result.data;
        console.log('✅ User data loaded:', this.userData);
        this.updateUIWithUserData(this.userData);
      } else {
        console.warn('⚠️ User data not found in Firestore');
        await this.createDefaultUserData(userId);
      }
    } catch (error) {
      console.error('❌ Error loading user data:', error);
    }
  },

  // Create default user data if not exists
  async createDefaultUserData(userId) {
    const user = auth.currentUser;
    if (!user) return;
    
    console.log('📝 Creating default user data...');
    
    const defaultData = {
      uid: userId,
      displayName: user.displayName || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      bio: '',
      title: '',
      location: '',
      education: '',
      languages: 'English, Indonesian',
      trustScore: 0,
      sessionsCompleted: 0,
      averageRating: 0,
      learningPartners: 0,
      verified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    try {
      await UserService.updateUserData(userId, defaultData);
      this.userData = defaultData;
      this.updateUIWithUserData(defaultData);
      console.log('✅ Default user data created');
    } catch (error) {
      console.error('❌ Error creating default data:', error);
    }
  },

  // Update UI with user data
  updateUIWithUserData(userData) {
    console.log('🎨 Updating workspace UI with:', userData);
    
    // Update greeting with dynamic time
    const header = document.querySelector('.page-header h1');
    if (header && userData.displayName) {
      const hour = new Date().getHours();
      let greeting = 'Welcome back';
      
      if (hour >= 5 && hour < 12) greeting = 'Good Morning';
      else if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
      else greeting = 'Good Evening';
      
      header.textContent = `${greeting}, ${userData.displayName}! 👋`;
      console.log('✅ Greeting updated to:', header.textContent);
    }
    
    // Update sidebar name
    const sidebarName = document.getElementById('sidebarName');
    if (sidebarName) {
      sidebarName.textContent = userData.displayName || 'User';
      console.log('✅ Sidebar name updated to:', userData.displayName);
    }
    
    // Update sidebar avatar with initials
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarAvatar && userData.displayName) {
      const initials = userData.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
      sidebarAvatar.textContent = initials;
      console.log('✅ Sidebar avatar updated to:', initials);
    }
    
    // Update sidebar status
    const sidebarStatus = document.getElementById('sidebarStatus');
    if (sidebarStatus) {
      sidebarStatus.textContent = userData.verified ? 'Trusted Member' : 'Member';
    }
    
    // Update trust score widget
    const trustScoreElement = document.querySelector('.score-value');
    if (trustScoreElement && userData.trustScore !== undefined) {
      trustScoreElement.textContent = userData.trustScore;
      console.log('✅ Trust score updated to:', userData.trustScore);
    }
    
    // Update trust circle progress
    this.updateTrustCircle(userData.trustScore || 0);
    
    // Update page title
    document.title = `${userData.displayName} | Dashboard - SkillSwap`;
  },

  // Update trust circle animation
  updateTrustCircle(score) {
    const circle = document.querySelector('.trust-progress');
    if (circle) {
      const circumference = 2 * Math.PI * 40; // r = 40
      const offset = circumference - (score / 100) * circumference;
      circle.style.strokeDasharray = `${circumference} ${circumference}`;
      circle.style.strokeDashoffset = offset;
    }
  },

  // Load dashboard data (posts, sessions, etc.)
  loadDashboardData() {
    // Load recent posts for activity feed
    this.postsUnsubscribe = PostsService.getPosts((posts) => {
      console.log(' Dashboard posts loaded:', posts.length);
      this.renderRecentActivity(posts.slice(0, 5));
    });
  },

  // Render recent activity
  renderRecentActivity(posts) {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    if (posts.length === 0) {
      activityList.innerHTML = `
        <div class="activity-item">
          <div class="activity-icon">📝</div>
          <div class="activity-details">
            <h4>No recent activity</h4>
            <p>Start posting to see activity here!</p>
          </div>
        </div>
      `;
      return;
    }
    
    activityList.innerHTML = posts.map(post => `
      <div class="activity-item">
        <div class="activity-icon">📝</div>
        <div class="activity-details">
          <h4>${this.escapeHtml(post.userName || 'User')}</h4>
          <p>${this.escapeHtml((post.content || '').substring(0, 50))}...</p>
        </div>
      </div>
    `).join('');
  },

  // Sidebar navigation
  initSidebarNavigation() {
    const menuItems = document.querySelectorAll('.sidebar-item');
    if (!menuItems.length) return;

    menuItems.forEach(item => {
      item.addEventListener('click', (e) => {
        if (item.getAttribute('href') === '#') {
          e.preventDefault();
          return;
        }
        menuItems.forEach(menu => menu.classList.remove('active'));
        item.classList.add('active');
      });
    });
  },

  // Widget tilt effect
  initWidgetTilt() {
    const widgets = document.querySelectorAll('.widget');
    if (!widgets.length) return;

    widgets.forEach(widget => {
      widget.addEventListener('mousemove', (e) => {
        const rect = widget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        widget.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        widget.style.transition = 'transform 0.1s ease-out';
      });

      widget.addEventListener('mouseleave', () => {
        widget.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        widget.style.transition = 'transform 0.5s ease-out';
      });
    });
  },

  // Search bar
  initSearchBar() {
    const searchBar = document.querySelector('.search-bar input');
    if (!searchBar) return;

    searchBar.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        console.log('🔍 Searching for:', searchBar.value);
      }
    });
  },

  // Notification button
  initNotificationBtn() {
    const notifBtn = document.querySelector('.icon-btn[aria-label="Notifications"]');
    if (!notifBtn) return;

    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.querySelector('.notification-panel');
      if (panel) {
        panel.classList.toggle('show');
      }
    });
  },

  // Topbar spotlight effect
  initTopbarSpotlight() {
    const topbar = document.querySelector('.dashboard-topbar');
    if (!topbar) return;

    topbar.addEventListener('mousemove', (e) => {
      const rect = topbar.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      topbar.style.setProperty('--mouse-x', `${x}px`);
      topbar.style.setProperty('--mouse-y', `${y}px`);
    });

    topbar.addEventListener('mouseleave', () => {
      topbar.style.setProperty('--mouse-x', '50%');
      topbar.style.setProperty('--mouse-y', '50%');
    });
  },

  // Helper: Escape HTML
  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (WorkspacePage.authUnsubscribe) {
    WorkspacePage.authUnsubscribe();
  }
  if (WorkspacePage.postsUnsubscribe) {
    WorkspacePage.postsUnsubscribe();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  WorkspacePage.init();
});

export default WorkspacePage;