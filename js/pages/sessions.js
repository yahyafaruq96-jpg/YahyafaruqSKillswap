/* ==========================================================
SkillSwap V2
Page: My Sessions (Fixed - Collection Structure)
Version: 4.0 (Production Ready)
========================================================== */

import { auth } from '../firebase/firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy,
  onSnapshot,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from '../firebase/firebase-config.js';

// Global State
let currentUser = null;
let currentUserId = null;
let sessions = [];
let currentTab = 'upcoming';
let currentRatingSessionId = null;
let currentRating = 0;
let unsubscribeSessions = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  console.log('📅 Session page loaded');
  
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      currentUserId = user.uid;
      console.log('✅ User logged in:', currentUserId);
      
      // Load sidebar data
      await loadSidebarData();
      
      // Load sessions
      await loadSessions();
    } else {
      console.log('⚠️ No user logged in');
      document.getElementById('sessionsList').innerHTML = `
        <div class="empty-state">
          <i class="las la-exclamation-circle"></i>
          <h3>Please login to view sessions</h3>
          <p>Redirecting to login...</p>
        </div>
      `;
      setTimeout(() => {
        window.location.href = '../auth/login.html';
      }, 2000);
    }
  });
});

// Load sidebar user data
async function loadSidebarData() {
  try {
    const userDoc = await getDoc(doc(db, 'users', currentUserId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      const name = data.displayName || currentUser.email || 'User';
      
      const sidebarName = document.getElementById('sidebarName');
      if (sidebarName) sidebarName.textContent = name;
      
      const sidebarAvatar = document.getElementById('sidebarAvatar');
      if (sidebarAvatar) sidebarAvatar.textContent = getUserInitials(name);
      
      const sidebarStatus = document.getElementById('sidebarStatus');
      if (sidebarStatus) sidebarStatus.textContent = data.verified ? 'Trusted Member' : 'Member';
      
      console.log('✅ Sidebar updated');
    }
  } catch (error) {
    console.error('❌ Error loading sidebar data:', error);
  }
}

// Load sessions from Firestore (using main collection with userId filter)
async function loadSessions() {
  try {
    showLoading(true);
    
    // Query sessions collection where userId matches current user
    const sessionsRef = collection(db, 'sessions');
    const q = query(
      sessionsRef, 
      where('userId', '==', currentUserId),
      orderBy('date', 'desc')
    );
    
    unsubscribeSessions = onSnapshot(q, (snapshot) => {
      sessions = [];
      snapshot.forEach(doc => {
        sessions.push({ id: doc.id, ...doc.data() });
      });
      
      console.log(`✅ Loaded ${sessions.length} sessions`);
      renderSessions();
      showLoading(false);
    }, (error) => {
      console.error('❌ Error loading sessions:', error);
      showErrorMessage('Failed to load sessions. Please check your connection.');
      showLoading(false);
    });
    
  } catch (error) {
    console.error('❌ Error setting up sessions listener:', error);
    showErrorMessage('Failed to load sessions');
    showLoading(false);
  }
}

// Save session to Firestore
async function saveSessionToFirestore(sessionData) {
  try {
    const docRef = doc(collection(db, 'sessions'));
    await setDoc(docRef, {
      ...sessionData,
      id: docRef.id,
      userId: currentUserId,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('❌ Error saving session:', error);
    showErrorMessage('Failed to save session');
    return false;
  }
}

// Update session in Firestore
async function updateSessionInFirestore(sessionId, updates) {
  try {
    const sessionRef = doc(db, 'sessions', sessionId);
    await updateDoc(sessionRef, updates);
    return true;
  } catch (error) {
    console.error('❌ Error updating session:', error);
    showErrorMessage('Failed to update session');
    return false;
  }
}

// Delete session from Firestore
async function deleteSessionFromFirestore(sessionId) {
  try {
    await deleteDoc(doc(db, 'sessions', sessionId));
    return true;
  } catch (error) {
    console.error('❌ Error deleting session:', error);
    showErrorMessage('Failed to delete session');
    return false;
  }
}

// Render sessions
function renderSessions() {
  const sessionsList = document.getElementById('sessionsList');
  if (!sessionsList) return;

  const filteredSessions = sessions.filter(session => session.status === currentTab);

  if (filteredSessions.length === 0) {
    const messages = {
      upcoming: { icon: 'la-calendar-alt', title: 'No Upcoming Sessions', text: 'You don\'t have any upcoming sessions scheduled.' },
      completed: { icon: 'la-check-circle', title: 'No Completed Sessions', text: 'You haven\'t completed any sessions yet.' },
      cancelled: { icon: 'la-times-circle', title: 'No Cancelled Sessions', text: 'You haven\'t cancelled any sessions yet. Great job!' }
    };
    const message = messages[currentTab];
    sessionsList.innerHTML = `
      <div class="empty-state">
        <i class="las ${message.icon}"></i>
        <h3>${message.title}</h3>
        <p>${message.text}</p>
      </div>
    `;
    return;
  }

  sessionsList.innerHTML = filteredSessions.map(session => {
    const dateObj = new Date(session.date);
    const day = dateObj.getDate();
    const month = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    const canRate = session.status === 'completed' && session.verified && !session.rated;

    return `
      <div class="session-card" data-session-id="${session.id}">
        <div class="session-date-badge">
          <div class="date-day">${day}</div>
          <div class="date-month">${month}</div>
        </div>
        <div class="session-content">
          <h3 class="session-title">${session.title}</h3>
          <div class="session-meta">
            <span class="meta-item"><i class="las la-clock"></i> ${session.time}</span>
            <span class="meta-item"><i class="las la-laptop"></i> ${session.platform}</span>
            <span class="meta-item"><i class="las la-hourglass-half"></i> ${session.duration} minutes</span>
          </div>
          <div class="session-partner">
            <div class="partner-avatar">${session.partner.avatar}</div>
            <div class="partner-info">
              <div class="partner-name">${session.partner.name}</div>
              <div class="partner-teaching">Teaching: ${session.partner.teaching}</div>
            </div>
          </div>
          ${session.status === 'cancelled' && session.cancelledReason ? `
            <div class="cancelled-reason">
              <i class="las la-exclamation-circle"></i> ${session.cancelledReason}
            </div>
          ` : ''}
        </div>
        <div class="session-actions">
          ${session.status === 'upcoming' ? `
            <span class="status-badge upcoming">UPCOMING</span>
            <button class="btn btn-secondary btn-sm" onclick="editSession('${session.id}')">
              <i class="las la-edit"></i> Edit
            </button>
            <button class="btn btn-success btn-sm" onclick="markAsComplete('${session.id}')">
              <i class="las la-check"></i> Mark Complete
            </button>
            <button class="btn btn-danger btn-sm" onclick="deleteSession('${session.id}')">
              <i class="las la-trash"></i> Delete
            </button>
            <button class="btn btn-primary btn-sm" onclick="joinSession('${session.id}')">
              <i class="las la-video"></i> Join
            </button>
          ` : session.status === 'completed' ? `
            <span class="status-badge completed">COMPLETED</span>
            <button class="btn btn-secondary btn-sm" onclick="viewSessionDetails('${session.id}')">
              <i class="las la-info-circle"></i> Details
            </button>
            ${canRate ? `
              <button class="btn btn-primary btn-sm" onclick="openRatingModal('${session.id}')">
                <i class="las la-star"></i> Rate Session
              </button>
            ` : session.rated ? `
              <div class="rating-display">
                ${renderStars(session.rating)}
                <span class="rating-text">(${session.rating}/5)</span>
              </div>
            ` : ''}
          ` : `
            <span class="status-badge cancelled">CANCELLED</span>
            <button class="btn btn-danger btn-sm" onclick="deleteSession('${session.id}')">
              <i class="las la-trash"></i> Delete
            </button>
          `}
        </div>
      </div>
    `;
  }).join('');
}

// Helper functions
function renderStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    stars += i <= rating ? '<i class="las la-star" style="color: #f59e0b;"></i>' : '<i class="las la-star" style="color: #666;"></i>';
  }
  return stars;
}

function getUserInitials(name) {
  if (!name) return '??';
  const names = name.trim().split(' ');
  if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
  return (names[0][0] + names[names.length - 1][0]).toUpperCase();
}

function showLoading(show) {
  let overlay = document.getElementById('loadingOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.className = 'loading-overlay';
    overlay.innerHTML = '<div class="loading-spinner"></div>';
    document.body.appendChild(overlay);
  }
  overlay.style.display = show ? 'flex' : 'none';
}

function showSuccessMessage(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast-success';
  toast.innerHTML = `<i class="las la-check-circle"></i> ${msg}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showErrorMessage(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast-error';
  toast.innerHTML = `<i class="las la-exclamation-circle"></i> ${msg}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Tab switching
window.switchTab = function(tabName, btn) {
  currentTab = tabName;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderSessions();
};

// View session details
window.viewSessionDetails = function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;

  const dateObj = new Date(session.date);
  const formattedDate = dateObj.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'sessionDetailModal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2><i class="las la-calendar-check"></i> Session Details</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
          <i class="las la-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="detail-header">
          <h3>${session.title}</h3>
          <span class="status-badge ${session.status}">${session.status.toUpperCase()}</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <div class="detail-icon"><i class="las la-calendar"></i></div>
            <div class="detail-info">
              <div class="detail-label">Date</div>
              <div class="detail-value">${formattedDate}</div>
            </div>
          </div>
          <div class="detail-item">
            <div class="detail-icon"><i class="las la-clock"></i></div>
            <div class="detail-info">
              <div class="detail-label">Time</div>
              <div class="detail-value">${session.time}</div>
            </div>
          </div>
          <div class="detail-item">
            <div class="detail-icon"><i class="las la-laptop"></i></div>
            <div class="detail-info">
              <div class="detail-label">Platform</div>
              <div class="detail-value">${session.platform}</div>
            </div>
          </div>
          <div class="detail-item">
            <div class="detail-icon"><i class="las la-hourglass-half"></i></div>
            <div class="detail-info">
              <div class="detail-label">Duration</div>
              <div class="detail-value">${session.duration} minutes</div>
            </div>
          </div>
          <div class="detail-item">
            <div class="detail-icon">
              <div class="partner-avatar" style="width: 40px; height: 40px; font-size: 16px;">${session.partner.avatar}</div>
            </div>
            <div class="detail-info">
              <div class="detail-label">Partner</div>
              <div class="detail-value">${session.partner.name}</div>
              <div class="detail-sub">Teaching: ${session.partner.teaching}</div>
            </div>
          </div>
          ${session.link ? `
            <div class="detail-item">
              <div class="detail-icon"><i class="las la-link"></i></div>
              <div class="detail-info">
                <div class="detail-label">Meeting Link</div>
                <a href="${session.link}" target="_blank" class="detail-link">${session.link}</a>
              </div>
            </div>
          ` : ''}
        </div>
        ${session.status === 'completed' && session.verified ? `
          <div class="verified-banner">
            <i class="las la-check-circle"></i>
            <div>
              <div class="verified-title">Session Verified</div>
              <div class="verified-text">This session has been verified as completed.</div>
            </div>
          </div>
        ` : ''}
        ${session.status === 'completed' && session.rated ? `
          <div class="rating-banner">
            <div class="rating-stars">${renderStars(session.rating)}</div>
            <div class="rating-text-banner">You rated this session ${session.rating}/5</div>
            ${session.comment ? `<div class="rating-comment">"${session.comment}"</div>` : ''}
          </div>
        ` : ''}
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
};

// Rating functions
window.openRatingModal = function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  if (!session.verified) { 
    alert('You can only rate sessions that have been verified as completed.'); 
    return; 
  }
  if (session.rated) { 
    alert('You have already rated this session.'); 
    return; 
  }

  currentRatingSessionId = sessionId;
  currentRating = 0;
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'ratingModal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2><i class="las la-star"></i> Rate Session</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
          <i class="las la-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="ratingForm">
          <div class="form-group">
            <label>How was your session?</label>
            <div class="star-rating" id="starRating">
              <i class="las la-star" onclick="setRating(1)" data-rating="1"></i>
              <i class="las la-star" onclick="setRating(2)" data-rating="2"></i>
              <i class="las la-star" onclick="setRating(3)" data-rating="3"></i>
              <i class="las la-star" onclick="setRating(4)" data-rating="4"></i>
              <i class="las la-star" onclick="setRating(5)" data-rating="5"></i>
            </div>
            <input type="hidden" id="ratingValue" value="0">
          </div>
          <div class="form-group">
            <label>Comment (Optional)</label>
            <textarea id="ratingComment" rows="4" placeholder="Share your experience..."></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
            <button type="submit" class="btn btn-primary">Submit Rating</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  document.getElementById('ratingForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const rating = parseInt(document.getElementById('ratingValue').value);
    const comment = document.getElementById('ratingComment').value.trim();
    
    if (rating === 0) { 
      alert('Please select a rating (1-5 stars).'); 
      return; 
    }

    await updateSessionInFirestore(currentRatingSessionId, {
      rated: true,
      rating: rating,
      comment: comment
    });
    
    showSuccessMessage(`Thank you! You rated this session ${rating}/5 stars.`);
    modal.remove();
  });
};

window.setRating = function(rating) {
  currentRating = rating;
  document.getElementById('ratingValue').value = rating;
  document.querySelectorAll('#starRating .la-star').forEach((star, index) => {
    star.style.color = index < rating ? '#f59e0b' : '#666';
  });
};

// Edit session
window.editSession = function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'editSessionModal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2><i class="las la-edit"></i> Edit Session</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
          <i class="las la-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="editSessionForm">
          <input type="hidden" id="editSessionId" value="${session.id}">
          <div class="form-group">
            <label>Session Title *</label>
            <input type="text" id="editTitle" value="${session.title}" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Date *</label>
              <input type="date" id="editDate" value="${session.date}" required>
            </div>
            <div class="form-group">
              <label>Time *</label>
              <input type="text" id="editTime" value="${session.time}" placeholder="e.g., 19:00 - 20:30 WIB" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Platform *</label>
              <select id="editPlatform" required>
                <option value="Online (Zoom)" ${session.platform === 'Online (Zoom)' ? 'selected' : ''}>Online (Zoom)</option>
                <option value="Online (Google Meet)" ${session.platform === 'Online (Google Meet)' ? 'selected' : ''}>Online (Google Meet)</option>
                <option value="Online (Microsoft Teams)" ${session.platform === 'Online (Microsoft Teams)' ? 'selected' : ''}>Online (Microsoft Teams)</option>
                <option value="Online (Discord)" ${session.platform === 'Online (Discord)' ? 'selected' : ''}>Online (Discord)</option>
                <option value="Offline" ${session.platform === 'Offline' ? 'selected' : ''}>Offline</option>
              </select>
            </div>
            <div class="form-group">
              <label>Duration (minutes) *</label>
              <input type="number" id="editDuration" value="${session.duration}" min="15" max="480" required>
            </div>
          </div>
          <div class="form-group">
            <label>Meeting Link (Optional)</label>
            <input type="url" id="editLink" value="${session.link || ''}" placeholder="https://zoom.us/j/...">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Partner Name *</label>
              <input type="text" id="editPartnerName" value="${session.partner.name}" required>
            </div>
            <div class="form-group">
              <label>Partner Teaching *</label>
              <input type="text" id="editPartnerTeaching" value="${session.partner.teaching}" required>
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
            <button type="submit" class="btn btn-primary">
              <i class="las la-save"></i> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  document.getElementById('editSessionForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const partnerName = document.getElementById('editPartnerName').value.trim();
    const nameParts = partnerName.split(' ');
    let avatar = '??';
    if (nameParts.length >= 2) {
      avatar = (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
    } else {
      avatar = partnerName.substring(0, 2).toUpperCase();
    }

    const updates = {
      title: document.getElementById('editTitle').value.trim(),
      date: document.getElementById('editDate').value,
      time: document.getElementById('editTime').value.trim(),
      platform: document.getElementById('editPlatform').value,
      duration: parseInt(document.getElementById('editDuration').value),
      link: document.getElementById('editLink').value.trim() || null,
      partner: {
        name: partnerName,
        avatar: avatar,
        teaching: document.getElementById('editPartnerTeaching').value.trim()
      }
    };

    await updateSessionInFirestore(sessionId, updates);
    showSuccessMessage(`Session "${updates.title}" updated successfully!`);
    modal.remove();
  });
};

// Schedule new session
window.openScheduleModal = function() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'scheduleSessionModal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2><i class="las la-calendar-plus"></i> Schedule New Session</h2>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
          <i class="las la-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <form id="scheduleSessionForm">
          <div class="form-group">
            <label>Session Title *</label>
            <input type="text" id="scheduleTitle" placeholder="e.g., React.js Advanced Hooks" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Date *</label>
              <input type="date" id="scheduleDate" required>
            </div>
            <div class="form-group">
              <label>Time *</label>
              <input type="text" id="scheduleTime" placeholder="e.g., 19:00 - 20:30 WIB" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Platform *</label>
              <select id="schedulePlatform" required>
                <option value="">Select Platform</option>
                <option value="Online (Zoom)">Online (Zoom)</option>
                <option value="Online (Google Meet)">Online (Google Meet)</option>
                <option value="Online (Microsoft Teams)">Online (Microsoft Teams)</option>
                <option value="Online (Discord)">Online (Discord)</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div class="form-group">
              <label>Duration (minutes) *</label>
              <input type="number" id="scheduleDuration" min="15" max="480" placeholder="e.g., 90" required>
            </div>
          </div>
          <div class="form-group">
            <label>Meeting Link (Optional)</label>
            <input type="url" id="scheduleLink" placeholder="https://zoom.us/j/...">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Partner Name *</label>
              <input type="text" id="schedulePartnerName" placeholder="e.g., Sarah Wijaya" required>
            </div>
            <div class="form-group">
              <label>Partner Teaching *</label>
              <input type="text" id="schedulePartnerTeaching" placeholder="e.g., UI/UX Design" required>
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
            <button type="submit" class="btn btn-primary">
              <i class="las la-calendar-check"></i> Schedule Session
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  document.getElementById('scheduleSessionForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const partnerName = document.getElementById('schedulePartnerName').value.trim();
    const nameParts = partnerName.split(' ');
    let avatar = '??';
    if (nameParts.length >= 2) {
      avatar = (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
    } else {
      avatar = partnerName.substring(0, 2).toUpperCase();
    }

    const newSession = {
      title: document.getElementById('scheduleTitle').value.trim(),
      date: document.getElementById('scheduleDate').value,
      time: document.getElementById('scheduleTime').value.trim(),
      platform: document.getElementById('schedulePlatform').value,
      duration: parseInt(document.getElementById('scheduleDuration').value),
      link: document.getElementById('scheduleLink').value.trim() || null,
      partner: {
        name: partnerName,
        avatar: avatar,
        teaching: document.getElementById('schedulePartnerTeaching').value.trim()
      },
      status: 'upcoming',
      verified: false,
      rated: false
    };

    const success = await saveSessionToFirestore(newSession);
    if (success) {
      showSuccessMessage(`Session "${newSession.title}" scheduled successfully!`);
      modal.remove();
    }
  });
};

// Delete session
window.deleteSession = async function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  
  if (!confirm(`Are you sure you want to delete "${session.title}"?`)) return;
  
  const success = await deleteSessionFromFirestore(sessionId);
  if (success) {
    showSuccessMessage('Session deleted successfully!');
  }
};

// Join session
window.joinSession = function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  if (session.link) {
    window.open(session.link, '_blank');
  } else {
    alert('No meeting link available.');
  }
};

// Mark as complete
window.markAsComplete = async function(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  
  if (!confirm(`Mark "${session.title}" as completed?`)) return;

  await updateSessionInFirestore(sessionId, {
    status: 'completed',
    verified: true,
    completedAt: serverTimestamp(),
    rated: false
  });
  
  showSuccessMessage('Session marked as completed!');
};

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (unsubscribeSessions) {
    unsubscribeSessions();
  }
});