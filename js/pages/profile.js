/* ==========================================================
SkillSwap V2
Page: Profile Logic (UPDATED - Only Skills I Offer)
Version: 6.0 (Skills to Learn Removed - Final Fixed)
========================================================== */

import PostsService from '../services/posts.service.js';
import UserService from '../services/user.service.js';
import { auth } from '../firebase/firebase-config.js';

const ProfilePage = {
  postsUnsubscribe: null,
  currentUserId: null,
  userData: null,
  isInitialized: false,
  
  // New properties for post features
  selectedPhoto: null,
  selectedSkill: null,
  selectedLocation: null,
  
  // Popular skills list
  popularSkills: [
    'React.js', 'Node.js', 'JavaScript', 'Python', 'UI/UX Design',
    'Figma', 'Firebase', 'MongoDB', 'CSS3', 'HTML5',
    'TypeScript', 'Vue.js', 'Angular', 'Docker', 'AWS',
    'Machine Learning', 'Data Science', 'Git', 'Linux', 'SQL'
  ],

  init() {
    if (this.isInitialized) {
      console.warn('⚠️ ProfilePage already initialized');
      return;
    }
    this.isInitialized = true;
    
    this.cacheDOM();
    this.bindEvents();
    this.initTabs();
    this.initStatsAnimation();
    this.initSkillBars();
    this.initTrustBars();
    this.initEditProfile();
    
    // Initialize Firebase Posts & User Data
    this.initFirebasePosts();
  },

  cacheDOM() {
    this.tabButtons = document.querySelectorAll('.tab-btn');
    this.tabContents = document.querySelectorAll('.tab-content');
    this.postInput = document.getElementById('postInput');
    this.submitPostBtn = document.getElementById('submitPostBtn');
    this.postFeed = document.getElementById('postFeed');
    this.photoInput = document.getElementById('photoInput');
    this.imagePreview = document.getElementById('imagePreview');
    this.previewImg = document.getElementById('previewImg');
    this.selectedSkillTag = document.getElementById('selectedSkillTag');
    this.skillTagName = document.getElementById('skillTagName');
    this.selectedLocation = document.getElementById('selectedLocation');
    this.locationName = document.getElementById('locationName');
  },

  bindEvents() {
    if (this.submitPostBtn) {
      this.submitPostBtn.addEventListener('click', () => this.submitPost());
    }

    if (this.postInput) {
      this.postInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.submitPost();
        }
      });
    }
  },

  // ============ FIREBASE POSTS & USER DATA ============
  initFirebasePosts() {
    const user = auth.currentUser;
    
    if (user) {
      this.currentUserId = user.uid;
      console.log('✅ User logged in:', user.uid);
      
      // Load user data from Firestore
      this.loadUserData(user.uid);
      
      // Listen to posts
      this.postsUnsubscribe = PostsService.getPosts((posts) => {
        console.log('📝 Posts updated:', posts.length);
        this.renderPosts(posts);
      });
    } else {
      console.warn('⚠️ User not logged in, using dummy posts');
      this.renderDummyPosts();
    }
  },

  // Load user data from Firestore
  async loadUserData(userId) {
    console.log('🔍 Loading user data for:', userId);
    
    try {
      const result = await UserService.getUserData(userId);
      console.log('📦 Load result:', result);
      
      if (result.success && result.data) {
        this.userData = result.data;
        console.log('✅ User data loaded:', this.userData);
        this.updateProfileUI(this.userData);
      } else {
        console.warn('⚠️ User data not found, creating default...');
        await this.createDefaultUserData(userId);
      }
    } catch (error) {
      console.error('❌ Error loading user data:', error);
    }
  },

  // Create default user data if not exists (UPDATED - Removed skillsToLearn)
  async createDefaultUserData(userId) {
    const user = auth.currentUser;
    if (!user) return;
    
    console.log('📝 Creating default user data...');
    
    const defaultData = {
      uid: userId,
      displayName: user.displayName || user.email?.split('@')[0] || 'User',
      email: user.email || '',
      photoURL: null,
      bio: '',
      title: '',
      location: '',
      education: '',
      languages: 'English, Indonesian',
      availability: 'Weekends & Evenings',
      skills: [],
      // skillsToLearn: [], ← DIHAPUS
      trustScore: 0,
      sessionsCompleted: 0,
      averageRating: 0,
      learningPartners: 0,
      verified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await UserService.updateUserData(userId, defaultData);
    if (result.success) {
      console.log('✅ Default user data created');
      this.userData = defaultData;
      this.updateProfileUI(defaultData);
    } else {
      console.error('❌ Failed to create default user data:', result.error);
    }
  },

  // Update profile UI with Firestore data
  updateProfileUI(userData) {
    if (!userData) {
      console.warn('⚠️ No user data to update UI');
      return;
    }
    
    console.log('🎨 Updating profile UI with:', userData);
    
    // Update name
    const nameElement = document.getElementById('profileName');
    if (nameElement && userData.displayName) {
      nameElement.innerHTML = `
        ${userData.displayName}
        ${userData.verified ? '<span class="badge badge-success badge-sm">✓ Verified</span>' : ''}
      `;
      console.log('  ✅ Name updated to:', userData.displayName);
    }
    
    // Update avatar with initials
    const initials = UserService.getUserInitials(userData.displayName);
    const avatarIds = ['profileAvatar', 'postAvatar', 'sidebarAvatar'];
    avatarIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = initials;
      }
    });
    console.log('  ✅ Avatar updated to:', initials);
    
    // Update sidebar name
    const sidebarName = document.getElementById('sidebarName');
    if (sidebarName) {
      sidebarName.textContent = userData.displayName || 'Loading...';
    }
    
    // Update sidebar status
    const sidebarStatus = document.getElementById('sidebarStatus');
    if (sidebarStatus) {
      sidebarStatus.textContent = userData.verified ? 'Trusted Member' : 'Member';
    }
    
    // Update title/bio
    const titleElement = document.getElementById('profileTitle');
    if (titleElement) {
      titleElement.textContent = userData.title || userData.bio || 'SkillSwap Member';
    }
    
    // Update about bio
    const bioElement = document.getElementById('aboutBio');
    if (bioElement) {
      bioElement.textContent = userData.bio || 'No bio yet. Click "Edit Profile" to add your bio!';
    }
    
    // Update meta info
    this.updateMetaInfo(userData);
    
    // Update stats
    this.updateStats(userData);
    
    // Update info grid
    this.updateInfoGrid(userData);
    
    // Update skills (ONLY Skills I Offer)
    this.updateSkills(userData);
    
    // Update page title
    document.title = `${userData.displayName} | Profile - SkillSwap`;
  },

  updateMetaInfo(userData) {
    const metaLocation = document.getElementById('metaLocation');
    const metaTitle = document.getElementById('metaTitle');
    const metaJoined = document.getElementById('metaJoined');
    
    if (metaLocation) {
      metaLocation.innerHTML = `<i class="las la-map-marker-alt"></i> ${userData.location || 'Not set'}`;
    }
    
    if (metaTitle) {
      metaTitle.innerHTML = `<i class="las la-briefcase"></i> ${userData.title || 'Not set'}`;
    }
    
    if (metaJoined && userData.createdAt) {
      try {
        const date = new Date(userData.createdAt.seconds ? userData.createdAt.seconds * 1000 : userData.createdAt);
        const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        metaJoined.innerHTML = `<i class="las la-calendar"></i> Joined ${monthYear}`;
      } catch (e) {
        metaJoined.innerHTML = `<i class="las la-calendar"></i> Joined recently`;
      }
    }
  },

  updateStats(userData) {
    const statIds = ['statSessions', 'statTrust', 'statRating', 'statPartners'];
    const values = [
      userData.sessionsCompleted || 0,
      userData.trustScore || 0,
      userData.averageRating || 0,
      userData.learningPartners || 0
    ];
    
    statIds.forEach((id, index) => {
      const el = document.getElementById(id);
      if (el) {
        el.setAttribute('data-count', values[index]);
      }
    });
    
    // Update trust circle
    const trustCircle = document.querySelector('.trust-circle-large');
    if (trustCircle) {
      const score = userData.trustScore || 0;
      trustCircle.style.background = `conic-gradient(var(--brand-primary) 0% ${score}%, var(--bg-tertiary) ${score}% 100%)`;
    }
    
    const trustValueLarge = document.getElementById('trustValueLarge');
    if (trustValueLarge) {
      trustValueLarge.textContent = userData.trustScore || 0;
    }
    
    // Re-animate stats
    this.initStatsAnimation();
  },

  updateInfoGrid(userData) {
    console.log('🔄 Updating info grid with:', userData);
    console.log('  Education value:', userData.education);
    
    const infoName = document.getElementById('infoName');
    const infoEmail = document.getElementById('infoEmail');
    const infoLocation = document.getElementById('infoLocation');
    const infoEducation = document.getElementById('infoEducation');
    const infoLanguages = document.getElementById('infoLanguages');
    const infoAvailability = document.getElementById('infoAvailability');
    
    if (infoName) {
      infoName.textContent = userData.displayName || '-';
      console.log('  ✅ infoName:', userData.displayName);
    }
    
    if (infoEmail) {
      infoEmail.textContent = userData.email || '-';
      console.log('  ✅ infoEmail:', userData.email);
    }
    
    if (infoLocation) {
      infoLocation.textContent = userData.location || '-';
      console.log('  ✅ infoLocation:', userData.location);
    }
    
    if (infoEducation) {
      infoEducation.textContent = userData.education || '-';
      console.log('  ✅ infoEducation:', userData.education);
    } else {
      console.error('❌ infoEducation element NOT FOUND!');
    }
    
    if (infoLanguages) {
      infoLanguages.textContent = userData.languages || 'English, Indonesian';
    }
    
    if (infoAvailability) {
      infoAvailability.textContent = userData.availability || 'Weekends & Evenings';
    }
  },

  // ============ SKILLS (UPDATED - Only Skills I Offer) ============
  updateSkills(userData) {
    const skillsOffered = document.getElementById('skillsOffered');
    
    if (skillsOffered) {
      const skills = userData.skills || [];
      if (skills.length > 0) {
        skillsOffered.innerHTML = skills.map(skill => 
          `<span class="skill-tag-item">${this.escapeHtml(skill)}</span>`
        ).join('');
      } else {
        skillsOffered.innerHTML = '<p style="color: #666;">No skills added yet</p>';
      }
    }
  },

  // ============ EDIT PROFILE ============
  initEditProfile() {
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openEditModal();
      });
    }
  },

  openEditModal() {
    console.log('📝 Opening edit modal...');
    console.log('  Current user data:', this.userData);
    
    // Remove existing modal if any
    const existingModal = document.querySelector('.edit-profile-modal');
    if (existingModal) {
      existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.className = 'edit-profile-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease;
    `;
    
    // UPDATED: Removed skillsToLearn field
    modal.innerHTML = `
      <div style="background: var(--bg-secondary, #1a1a1a); border: 1px solid var(--border-color, #333); border-radius: 16px; padding: 32px; max-width: 600px; width: 90%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--border-color, #333);">
          <h2 style="margin: 0; font-size: 24px; font-weight: 700; color: var(--text-primary, #fff);">Edit Profile</h2>
          <button id="closeEditModal" style="background: none; border: none; color: var(--text-muted, #888); font-size: 24px; cursor: pointer; padding: 4px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 6px;">
            <i class="las la-times"></i>
          </button>
        </div>
        
        <form id="editProfileForm">
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Full Name</label>
            <input type="text" id="editName" value="${this.escapeHtml(this.userData?.displayName || '')}" required 
              style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
          </div>
          
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Title</label>
            <input type="text" id="editTitle" value="${this.escapeHtml(this.userData?.title || '')}" placeholder="Full Stack Developer..."
              style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
          </div>
          
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">About</label>
            <textarea id="editBio" rows="4" placeholder="Tell us about yourself..."
              style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; resize: vertical; font-family: inherit; box-sizing: border-box;">${this.escapeHtml(this.userData?.bio || '')}</textarea>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Location</label>
              <input type="text" id="editLocation" value="${this.escapeHtml(this.userData?.location || '')}" placeholder="Jakarta, Indonesia"
                style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Education</label>
              <input type="text" id="editEducation" value="${this.escapeHtml(this.userData?.education || '')}" placeholder="B.Sc. Computer Science"
                style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
            </div>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Languages</label>
              <input type="text" id="editLanguages" value="${this.escapeHtml(this.userData?.languages || 'English, Indonesian')}" placeholder="English, Indonesian"
                style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Availability</label>
              <select id="editAvailability" style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
                <option value="Weekends & Evenings" ${this.userData?.availability === 'Weekends & Evenings' ? 'selected' : ''}>Weekends & Evenings</option>
                <option value="Weekdays Only" ${this.userData?.availability === 'Weekdays Only' ? 'selected' : ''}>Weekdays Only</option>
                <option value="Flexible" ${this.userData?.availability === 'Flexible' ? 'selected' : ''}>Flexible</option>
                <option value="Mornings Only" ${this.userData?.availability === 'Mornings Only' ? 'selected' : ''}>Mornings Only</option>
              </select>
            </div>
          </div>
          
          <div style="margin-bottom: 24px;">
            <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500; color: var(--text-primary, #fff);">Skills You Offer (comma separated)</label>
            <input type="text" id="editSkills" value="${(this.userData?.skills || []).join(', ')}" placeholder="React.js, JavaScript, Node.js"
              style="width: 100%; padding: 12px 16px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; outline: none; box-sizing: border-box;">
          </div>
          
          <div style="display: flex; gap: 12px; justify-content: flex-end;">
            <button type="button" id="cancelEdit" 
              style="padding: 12px 24px; background: var(--bg-tertiary, #2a2a2a); border: 1px solid var(--border-color, #333); border-radius: 8px; color: var(--text-primary, #fff); font-size: 16px; font-weight: 500; cursor: pointer;">
              Cancel
            </button>
            <button type="submit" 
              style="padding: 12px 24px; background: var(--brand-primary, #3b82f6); border: none; border-radius: 8px; color: white; font-size: 16px; font-weight: 500; cursor: pointer;">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Bind events
    const closeBtn = document.getElementById('closeEditModal');
    const cancelBtn = document.getElementById('cancelEdit');
    const form = document.getElementById('editProfileForm');
    
    closeBtn.addEventListener('click', () => {
      modal.remove();
    });
    
    cancelBtn.addEventListener('click', () => {
      modal.remove();
    });
    
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    // UPDATED: Form submit without skillsToLearn
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = {
        displayName: document.getElementById('editName').value.trim(),
        title: document.getElementById('editTitle').value.trim(),
        bio: document.getElementById('editBio').value.trim(),
        location: document.getElementById('editLocation').value.trim(),
        education: document.getElementById('editEducation').value.trim(),
        languages: document.getElementById('editLanguages').value.trim(),
        availability: document.getElementById('editAvailability').value,
        skills: document.getElementById('editSkills').value.split(',').map(s => s.trim()).filter(s => s)
        // skillsToLearn: ← DIHAPUS
      };
      
      console.log('💾 Saving profile data:', formData);
      console.log('  Skills to save:', formData.skills);
      
      await this.saveProfile(formData);
      modal.remove();
    });
    
    // Focus on first input
    setTimeout(() => {
      const nameInput = document.getElementById('editName');
      if (nameInput) nameInput.focus();
    }, 100);
  },

  // UPDATED: saveProfile without skillsToLearn
  async saveProfile(formData) {
    const user = auth.currentUser;
    if (!user) {
      alert('Please login to update profile!');
      return;
    }

    console.log('💾 Saving profile for user:', user.uid);
    console.log('  Data to save:', formData);

    try {
      const completeData = {
        displayName: formData.displayName || '',
        title: formData.title || '',
        bio: formData.bio || '',
        location: formData.location || '',
        education: formData.education || '',
        languages: formData.languages || 'English, Indonesian',
        availability: formData.availability || 'Weekends & Evenings',
        skills: formData.skills || [],
        // skillsToLearn: ← DIHAPUS
        updatedAt: new Date().toISOString()
      };

      console.log('  Complete data to save:', completeData);

      const result = await UserService.updateUserData(user.uid, completeData);
      
      if (result.success) {
        console.log('✅ Profile updated successfully');
        this.showSuccessMessage('Profile updated successfully!');
        
        // Reload user data to get fresh data
        await this.loadUserData(user.uid);
      } else {
        console.error('❌ Update error:', result.error);
        alert('Failed to update profile: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Save profile error:', error);
      alert('Error: ' + error.message);
    }
  },

  // ============ PHOTO UPLOAD ============
  selectPhoto() {
    if (this.photoInput) {
      this.photoInput.click();
    }
  },

  handlePhotoSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file!');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB!');
      return;
    }

    this.selectedPhoto = file;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (this.previewImg) {
        this.previewImg.src = e.target.result;
      }
      if (this.imagePreview) {
        this.imagePreview.style.display = 'block';
      }
    };
    reader.readAsDataURL(file);
  },

  removeImage() {
    this.selectedPhoto = null;
    if (this.photoInput) {
      this.photoInput.value = '';
    }
    if (this.imagePreview) {
      this.imagePreview.style.display = 'none';
    }
  },

  // ============ SKILL TAGGING ============
  openSkillTagger() {
    const modal = document.createElement('div');
    modal.className = 'skill-tagger-modal';
    modal.innerHTML = `
      <div class="skill-tagger-content">
        <div class="skill-tagger-header">
          <h3>Select Skill</h3>
          <button class="close-skill-tagger" onclick="ProfilePage.closeSkillTagger()">
            <i class="las la-times"></i>
          </button>
        </div>
        <input type="text" class="skill-tagger-search" placeholder="Search skills..." id="skillSearch" oninput="ProfilePage.filterSkills(this.value)">
        <div class="skill-list" id="skillList">
          ${this.renderSkillList(this.popularSkills)}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  },

  renderSkillList(skills) {
    return skills.map(skill => `
      <div class="skill-item" onclick="ProfilePage.selectSkill('${this.escapeHtml(skill)}')">
        <span>${this.escapeHtml(skill)}</span>
        <i class="las la-check"></i>
      </div>
    `).join('');
  },

  filterSkills(searchTerm) {
    const filtered = this.popularSkills.filter(skill => 
      skill.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const skillList = document.getElementById('skillList');
    if (skillList) {
      skillList.innerHTML = this.renderSkillList(filtered);
    }
  },

  selectSkill(skill) {
    this.selectedSkill = skill;
    if (this.skillTagName) {
      this.skillTagName.textContent = skill;
    }
    if (this.selectedSkillTag) {
      this.selectedSkillTag.style.display = 'inline-flex';
    }
    this.closeSkillTagger();
  },

  removeSkillTag() {
    this.selectedSkill = null;
    const skillElement = document.getElementById('selectedSkillTag');
    if (skillElement) {
      skillElement.style.display = 'none';
    }
    if (this.skillTagName) {
      this.skillTagName.textContent = '';
    }
  },

  closeSkillTagger() {
    const modal = document.querySelector('.skill-tagger-modal');
    if (modal) {
      modal.remove();
    }
  },

  // ============ LOCATION ============
  async getLocation() {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser!');
      return;
    }

    const locationBtn = event.target.closest('.post-action-btn');
    const originalContent = locationBtn.innerHTML;
    locationBtn.innerHTML = `
      <span class="location-loading">
        <i class="las la-spinner la-spin"></i>
        <span>Getting location...</span>
      </span>
    `;

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude } = position.coords;

      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      const data = await response.json();

      const location = data.display_name.split(',')[0] + ', ' + 
                      (data.address.city || data.address.town || data.address.village || '');

      this.selectedLocation = {
        latitude,
        longitude,
        name: location
      };

      if (this.locationName) {
        this.locationName.textContent = location;
      }
      
      const locationElement = document.getElementById('selectedLocation');
      if (locationElement) {
        locationElement.style.display = 'inline-flex';
      }

    } catch (error) {
      console.error('Location error:', error);
      alert('Unable to get your location. Please enable location services.');
    } finally {
      if (locationBtn) {
        locationBtn.innerHTML = originalContent;
      }
    }
  },

  removeLocation() {
    this.selectedLocation = null;
    const locationElement = document.getElementById('selectedLocation');
    if (locationElement) {
      locationElement.style.display = 'none';
    }
    if (this.locationName) {
      this.locationName.textContent = '';
    }
  },

  // ============ SUBMIT POST ============
  async submitPost() {
    if (!this.postInput) return;
    
    const content = this.postInput.value.trim();
    if (!content && !this.selectedPhoto) {
      alert('Please write something or add a photo!');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      alert('Please login to post!');
      return;
    }

    this.submitPostBtn.disabled = true;
    this.submitPostBtn.innerHTML = '<i class="las la-spinner la-spin icon-sm"></i> Posting...';

    try {
      let photoUrl = null;
      if (this.selectedPhoto) {
        photoUrl = await this.convertToBase64(this.selectedPhoto);
      }

      const postData = {
        userId: user.uid,
        userName: this.userData?.displayName || user.displayName || 'User',
        userInitials: UserService.getUserInitials(this.userData?.displayName || user.displayName),
        content: content,
        skillTag: this.selectedSkill,
        location: this.selectedLocation ? this.selectedLocation.name : null,
        photoUrl: photoUrl,
        likes: 0,
        likedBy: [],
        comments: 0,
        visibility: 'public',
        createdAt: new Date().toISOString()
      };

      const result = await PostsService.createPostFromData(postData);

      if (result.success) {
        console.log('✅ Post created:', result.postId);
        
        this.postInput.value = '';
        this.removeImage();
        this.removeSkillTag();
        this.removeLocation();
        
        this.showSuccessMessage('Post published successfully!');
      } else {
        console.error('❌ Failed to create post:', result.error);
        alert('Failed to create post: ' + result.error);
      }
    } catch (error) {
      console.error('Submit post error:', error);
      alert('Error: ' + error.message);
    } finally {
      this.submitPostBtn.disabled = false;
      this.submitPostBtn.innerHTML = '<i class="las la-paper-plane icon-sm"></i> Post';
    }
  },

  convertToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // ============ RENDER POSTS ============
  renderPosts(posts) {
    if (!this.postFeed) return;

    if (posts.length === 0) {
      this.postFeed.innerHTML = `
        <div class="empty-posts">
          <i class="las la-clipboard-list" style="font-size: 64px; margin-bottom: 16px;"></i>
          <h3>No posts yet</h3>
          <p>Be the first to share your learning journey!</p>
        </div>
      `;
      return;
    }

    const user = auth.currentUser;
    const currentUserId = user ? user.uid : null;

    this.postFeed.innerHTML = posts.map(post => {
      const isLiked = post.likedBy && post.likedBy.includes(currentUserId);
      const timeAgo = PostsService.formatTimestamp(post.createdAt);
      
      return `
        <div class="post-card ${post.photoUrl ? 'has-image' : ''}" data-post-id="${post.id}">
          <div class="post-header">
            <div class="post-avatar">${post.userInitials || '??'}</div>
            <div class="post-info">
              <h4>${this.escapeHtml(post.userName || 'User')}</h4>
              <span>
                <i class="las la-clock icon-xs"></i> ${timeAgo} • 
                <i class="las la-globe icon-xs"></i> Public
              </span>
            </div>
            ${post.userId === currentUserId ? `
              <button class="post-delete-btn" onclick="ProfilePage.deletePost('${post.id}')" title="Delete post">
                <i class="las la-trash-alt"></i>
              </button>
            ` : ''}
          </div>
          <div class="post-content">
            <p>${this.escapeHtml(post.content)}</p>
            ${post.photoUrl ? `
              <div class="post-image">
                <img src="${post.photoUrl}" alt="Post image" onerror="this.style.display='none'">
              </div>
            ` : ''}
            ${post.skillTag ? `<div class="post-skill-tag"><i class="las la-book icon-xs"></i> ${this.escapeHtml(post.skillTag)}</div>` : ''}
            ${post.location ? `<div class="post-location"><i class="las la-map-marker-alt icon-xs"></i> ${this.escapeHtml(post.location)}</div>` : ''}
          </div>
          <div class="post-stats">
            <span>
              <i class="las la-thumbs-up icon-xs"></i> ${post.likes || 0} Likes
            </span>
            <span>
              <i class="las la-comment-alt icon-xs"></i> ${post.comments || 0} Comments
            </span>
          </div>
          <div class="post-actions-bottom">
            <button class="post-action-btn like-btn ${isLiked ? 'liked' : ''}" onclick="ProfilePage.toggleLike('${post.id}')">
              <i class="las ${isLiked ? 'la-heart' : 'la-heart-o'} icon-sm"></i>
              <span>${isLiked ? 'Liked' : 'Like'}</span>
            </button>
            <button class="post-action-btn">
              <i class="las la-comment-alt icon-sm"></i>
              <span>Comment</span>
            </button>
            <button class="post-action-btn">
              <i class="las la-share-alt icon-sm"></i>
              <span>Share</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  renderDummyPosts() {
    if (!this.postFeed) return;

    this.postFeed.innerHTML = `
      <div class="empty-posts">
        <i class="las la-clipboard-list" style="font-size: 64px; margin-bottom: 16px;"></i>
        <h3>Welcome to SkillSwap!</h3>
        <p>Start sharing your learning journey.</p>
      </div>
    `;
  },

  async toggleLike(postId) {
    const user = auth.currentUser;
    if (!user) {
      alert('Please login to like posts!');
      return;
    }

    try {
      const result = await PostsService.toggleLike(postId, user.uid);
      if (result.success) {
        console.log(result.liked ? '❤️ Liked' : '💔 Unliked');
      } else {
        console.error('Toggle like error:', result.error);
      }
    } catch (error) {
      console.error('Toggle like error:', error);
    }
  },

  async deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const result = await PostsService.deletePost(postId);
      if (result.success) {
        console.log('✅ Post deleted');
        this.showSuccessMessage('Post deleted successfully!');
      } else {
        console.error('Delete post error:', result.error);
        alert('Failed to delete post: ' + result.error);
      }
    } catch (error) {
      console.error('Delete post error:', error);
      alert('Error: ' + error.message);
    }
  },

  showSuccessMessage(message) {
    const toast = document.createElement('div');
    toast.innerHTML = `<i class="las la-check-circle"></i> ${message}`;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--success);
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideIn 0.3s ease;
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'Poppins', sans-serif;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  initTabs() {
    if (!this.tabButtons.length) return;

    this.tabButtons.forEach(button => {
      // Prevent duplicate listeners
      if (button.dataset.bound) return;
      button.dataset.bound = 'true';
      
      button.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetTab = button.dataset.tab;
        if (!targetTab) return;

        this.tabButtons.forEach(btn => btn.classList.remove('active'));
        this.tabContents.forEach(content => content.classList.remove('active'));

        button.classList.add('active');

        const targetContent = document.getElementById(targetTab);
        if (targetContent) {
          targetContent.classList.add('active');
        }
      });
    });
  },

  initStatsAnimation() {
    const statValues = document.querySelectorAll('.stat-value');
    
    statValues.forEach(stat => {
      const target = parseFloat(stat.dataset.count);
      if (isNaN(target)) return;
      
      const isDecimal = target % 1 !== 0;
      const duration = 1500;
      const startTime = performance.now();

      const animate = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = target * easeOut;
        
        stat.textContent = isDecimal ? current.toFixed(1) : Math.round(current);

        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    });
  },

  initSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    skillBars.forEach((bar, index) => {
      setTimeout(() => {
        const progress = bar.dataset.progress;
        bar.style.width = `${progress}%`;
      }, index * 100);
    });
  },

  initTrustBars() {
    const factorBars = document.querySelectorAll('.factor-fill');
    
    factorBars.forEach((bar, index) => {
      setTimeout(() => {
        const progress = bar.dataset.progress;
        bar.style.width = `${progress}%`;
      }, index * 150);
    });
  }
};

window.addEventListener('beforeunload', () => {
  if (ProfilePage.postsUnsubscribe) {
    ProfilePage.postsUnsubscribe();
  }
});

// Prevent double initialization
if (!window.ProfilePageInitialized) {
  window.ProfilePageInitialized = true;
  document.addEventListener('DOMContentLoaded', () => {
    ProfilePage.init();
  });
}

window.ProfilePage = ProfilePage;

export default ProfilePage;