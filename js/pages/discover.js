/* ==========================================================
SkillSwap V2
Page: Discover Skills
Version: 2.2 (Fixed Chat Button + Sidebar + Icons)
========================================================== */

import { auth } from '../firebase/firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import UserService from '../services/user.service.js';
import ChatService from '../services/chat.service.js';

const DiscoverPage = {
  currentUserId: null,
  userData: null,
  allUsers: [],
  filteredUsers: [],
  authUnsubscribe: null,
  currentFilter: 'all',

  // Categories for filter
  categories: [
    { id: 'all', name: 'All Skills', icon: '' },
    { id: 'programming', name: 'Programming', icon: '💻' },
    { id: 'design', name: 'Design', icon: '🎨' },
    { id: 'language', name: 'Language', icon: '🗣️' },
    { id: 'music', name: 'Music', icon: '🎵' },
    { id: 'business', name: 'Business', icon: '💼' }
  ],

  // Skills mapping to categories
  skillCategories: {
    'React.js': 'programming',
    'Node.js': 'programming',
    'JavaScript': 'programming',
    'Python': 'programming',
    'TypeScript': 'programming',
    'Vue.js': 'programming',
    'Angular': 'programming',
    'Firebase': 'programming',
    'MongoDB': 'programming',
    'SQL': 'programming',
    'Git': 'programming',
    'Linux': 'programming',
    'Docker': 'programming',
    'AWS': 'programming',
    'Machine Learning': 'programming',
    'Data Science': 'programming',
    'UI/UX Design': 'design',
    'Figma': 'design',
    'CSS3': 'design',
    'HTML5': 'design',
    'English': 'language',
    'Indonesian': 'language',
    'Japanese': 'language',
    'Guitar': 'music',
    'Piano': 'music',
    'Marketing': 'business',
    'Public Speaking': 'business'
  },

  init() {
    console.log('🔍 DiscoverPage initializing...');
    this.cacheDOM();
    this.bindEvents();
    this.renderCategories();
    
    // Wait for auth
    this.waitForAuth();
  },

  cacheDOM() {
    this.searchInput = document.getElementById('searchInput');
    this.usersContainer = document.getElementById('usersContainer');
    this.categoriesContainer = document.getElementById('categoriesContainer');
    this.loadingState = document.getElementById('loadingState');
    this.emptyState = document.getElementById('emptyState');
    
    console.log(' DOM elements:', {
      searchInput: !!this.searchInput,
      usersContainer: !!this.usersContainer,
      categoriesContainer: !!this.categoriesContainer
    });
  },

  bindEvents() {
    // Search input
    if (this.searchInput) {
      this.searchInput.addEventListener('input', () => {
        this.applyFilters();
      });
    }
  },

  // Wait for auth state
  waitForAuth() {
    console.log(' Waiting for auth state...');
    
    this.authUnsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('✅ Auth ready! User:', user.uid);
        this.currentUserId = user.uid;
        this.loadCurrentUser();
        this.loadUsers();
      } else {
        console.warn('⚠️ No user logged in, redirecting to login...');
        window.location.href = '../auth/login.html';
      }
    });
  },

  // Load current user data
  async loadCurrentUser() {
    try {
      const result = await UserService.getUserData(this.currentUserId);
      if (result.success && result.data) {
        this.userData = result.data;
        console.log('✅ Current user loaded:', this.userData.displayName);
        this.updateSidebar(this.userData);
      }
    } catch (error) {
      console.error('❌ Error loading current user:', error);
    }
  },

  // Update sidebar with user data
  updateSidebar(userData) {
    // Update sidebar name
    const sidebarName = document.getElementById('sidebarName');
    if (sidebarName) {
      sidebarName.textContent = userData.displayName || 'User';
    }
    
    // Update sidebar avatar
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarAvatar && userData.displayName) {
      const initials = userData.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
      sidebarAvatar.textContent = initials;
    }
    
    // Update sidebar status
    const sidebarStatus = document.getElementById('sidebarStatus');
    if (sidebarStatus) {
      sidebarStatus.textContent = userData.verified ? 'Trusted Member' : 'Member';
    }
    
    console.log('✅ Sidebar updated');
  },

  // Load all users from Firestore
  async loadUsers() {
    console.log(' Loading users from Firestore...');
    
    if (this.loadingState) {
      this.loadingState.style.display = 'flex';
    }
    
    try {
      const result = await UserService.getAllUsers(this.currentUserId);
      
      if (result.success && result.data) {
        this.allUsers = result.data;
        this.filteredUsers = [...this.allUsers];
        console.log(`✅ Loaded ${this.allUsers.length} users`);
        
        if (this.allUsers.length === 0) {
          this.showEmptyState('No users found. Register more accounts to see users here!');
        } else {
          this.renderUsers();
        }
      } else {
        console.warn('️ No users found');
        this.showEmptyState('No users found. Register more accounts to see users here!');
      }
    } catch (error) {
      console.error('❌ Error loading users:', error);
      this.showEmptyState('Error loading users. Please try again.');
    } finally {
      if (this.loadingState) {
        this.loadingState.style.display = 'none';
      }
    }
  },

  // Render categories filter
  renderCategories() {
    if (!this.categoriesContainer) {
      console.warn('⚠️ categoriesContainer not found');
      return;
    }
    
    this.categoriesContainer.innerHTML = this.categories.map(cat => `
      <button class="category-btn ${cat.id === 'all' ? 'active' : ''}" 
              data-category="${cat.id}">
        <span>${cat.icon}</span>
        <span>${cat.name}</span>
      </button>
    `).join('');
    
    // Add click listeners
    this.categoriesContainer.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.filterByCategory(btn.dataset.category);
      });
    });
  },

  // Filter by category
  filterByCategory(categoryId) {
    this.currentFilter = categoryId;
    
    // Update active button
    this.categoriesContainer.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.category === categoryId) {
        btn.classList.add('active');
      }
    });
    
    // Re-apply filters
    this.applyFilters();
  },

  // Apply all filters
  applyFilters() {
    const searchTerm = this.searchInput?.value.toLowerCase() || '';
    
    this.filteredUsers = this.allUsers.filter(user => {
      // Category filter
      const userSkills = user.skills || [];
      const userSkillsToLearn = user.skillsToLearn || [];
      const allSkills = [...userSkills, ...userSkillsToLearn];
      
      let matchesCategory = true;
      if (this.currentFilter !== 'all') {
        matchesCategory = allSkills.some(skill => 
          this.skillCategories[skill] === this.currentFilter
        );
      }
      
      // Search filter
      let matchesSearch = true;
      if (searchTerm) {
        matchesSearch = 
          (user.displayName || '').toLowerCase().includes(searchTerm) ||
          (user.bio || '').toLowerCase().includes(searchTerm) ||
          (user.location || '').toLowerCase().includes(searchTerm) ||
          allSkills.some(skill => skill.toLowerCase().includes(searchTerm));
      }
      
      return matchesCategory && matchesSearch;
    });
    
    if (this.filteredUsers.length === 0) {
      this.showEmptyState('No users match your search or filter');
    } else {
      this.renderUsers();
    }
  },

  // Render users grid
  renderUsers() {
    if (!this.usersContainer) {
      console.error('❌ usersContainer not found');
      return;
    }
    
    if (this.emptyState) {
      this.emptyState.style.display = 'none';
    }
    
    this.usersContainer.innerHTML = this.filteredUsers.map(user => {
      const initials = this.getUserInitials(user.displayName);
      const skills = (user.skills || []).slice(0, 3);
      const skillsHtml = skills.map(skill => 
        `<span class="skill-tag">${this.escapeHtml(skill)}</span>`
      ).join('');
      
      return `
        <div class="user-card" data-user-id="${user.uid}">
          <div class="user-card-header">
            <div class="user-avatar-large">${initials}</div>
            ${user.verified ? '<div class="verified-badge">✓</div>' : ''}
          </div>
          
          <div class="user-card-body">
            <h3 class="user-name">${this.escapeHtml(user.displayName || 'User')}</h3>
            <p class="user-title">${this.escapeHtml(user.title || user.bio || 'SkillSwap Member')}</p>
            
            ${user.location ? `
              <div class="user-location">
                <i class="las la-map-marker-alt"></i>
                <span>${this.escapeHtml(user.location)}</span>
              </div>
            ` : ''}
            
            <div class="user-skills">
              ${skillsHtml}
              ${(user.skills || []).length > 3 ? `<span class="skill-tag more">+${user.skills.length - 3}</span>` : ''}
            </div>
            
            <div class="user-stats">
              <div class="stat">
                <span class="stat-value">${user.trustScore || 0}</span>
                <span class="stat-label">Trust</span>
              </div>
              <div class="stat">
                <span class="stat-value">${user.sessionsCompleted || 0}</span>
                <span class="stat-label">Sessions</span>
              </div>
              <div class="stat">
                <span class="stat-value">${user.averageRating || 0}</span>
                <span class="stat-label">Rating</span>
              </div>
            </div>
          </div>
          
          <div class="user-card-footer">
            <button class="btn btn-primary btn-sm start-chat-btn" data-user-id="${user.uid}">
              <i class="las la-comments"></i>
              <span>Chat</span>
            </button>
            <button class="btn btn-secondary btn-sm view-profile-btn" data-user-id="${user.uid}">
              <i class="las la-user"></i>
              <span>View Profile</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
    
    // Add event listeners to buttons
    this.usersContainer.querySelectorAll('.start-chat-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const userId = btn.dataset.userId;
        this.startChat(userId);
      });
    });
    
    this.usersContainer.querySelectorAll('.view-profile-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const userId = btn.dataset.userId;
        this.viewProfile(userId);
      });
    });
    
    console.log(`✅ Rendered ${this.filteredUsers.length} users`);
  },

  // Get user initials
  getUserInitials(displayName) {
    if (!displayName) return '??';
    const names = displayName.trim().split(' ');
    if (names.length === 1) {
      return names[0].substring(0, 2).toUpperCase();
    }
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  },

  // Show empty state
  showEmptyState(message = 'No users found') {
    if (this.usersContainer) {
      this.usersContainer.innerHTML = '';
    }
    if (this.emptyState) {
      const p = this.emptyState.querySelector('p');
      if (p) p.textContent = message;
      this.emptyState.style.display = 'flex';
    }
  },

  // Start chat with user - FIXED VERSION
  async startChat(userId) {
    if (!this.currentUserId) {
      alert('Please login to start a chat!');
      return;
    }
    
    if (userId === this.currentUserId) {
      alert('You cannot chat with yourself!');
      return;
    }
    
    console.log('💬 Starting chat with:', userId);
    
    try {
      // Create or get conversation using ChatService
      const result = await ChatService.getOrCreateConversation(this.currentUserId, userId);
      
      if (result.success) {
        console.log('✅ Conversation created:', result.conversationId);
        
        // Show success message
        const toast = document.createElement('div');
        toast.textContent = '✅ Conversation started! Redirecting to Messages...';
        toast.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: var(--success, #22c55e);
          color: white;
          padding: 12px 24px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 10000;
          animation: slideIn 0.3s ease;
          font-family: 'Poppins', sans-serif;
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
          toast.style.animation = 'slideOut 0.3s ease';
          setTimeout(() => toast.remove(), 300);
        }, 2000);
        
        // Redirect to messages page after a short delay
        setTimeout(() => {
          window.location.href = '../messages/index.html';
        }, 500);
      } else {
        console.error('❌ Failed to create conversation:', result.error);
        alert('Failed to start chat: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Error starting chat:', error);
      alert('Error: ' + error.message);
    }
  },

  // View user profile
  viewProfile(userId) {
    console.log('👤 Viewing profile:', userId);
    // For now, show alert - can be enhanced later
    alert('Profile view feature coming soon!');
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
  if (DiscoverPage.authUnsubscribe) {
    DiscoverPage.authUnsubscribe();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  DiscoverPage.init();
});

export default DiscoverPage;