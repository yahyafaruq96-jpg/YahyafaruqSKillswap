/* ==========================================================
SkillSwap V2
Page: Messages / Chat (Fixed - Auto Display User List)
Version: 5.1 (Auto-Load Conversations & Users)
========================================================== */

import ChatService from '../services/chat.service.js';
import UserService from '../services/user.service.js';
import { auth } from '../firebase/firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const MessagesPage = {
  conversationsUnsubscribe: null,
  messagesUnsubscribe: null,
  typingUnsubscribe: null,
  statusUnsubscribe: null,
  authUnsubscribe: null,
  
  currentUserId: null,
  currentConversation: null,
  conversations: [],
  messages: [],
  allUsers: [],
  pendingFile: null,
  typingTimeout: null,
  fileInput: null,
  isInitialized: false,

  init() {
    console.log(' MessagesPage initializing...');
    this.cacheDOM();
    this.bindEvents();
    this.initFileUpload();
    
    // Wait for auth
    this.waitForAuth();
  },

  cacheDOM() {
    this.conversationList = document.getElementById('conversationList');
    this.chatMain = document.getElementById('chatMain');
    this.chatSearch = document.getElementById('chatSearch');
    
    console.log(' DOM cached:', {
      conversationList: !!this.conversationList,
      chatMain: !!this.chatMain,
      chatSearch: !!this.chatSearch
    });
  },

  bindEvents() {
    if (this.chatSearch) {
      this.chatSearch.addEventListener('input', (e) => {
        this.filterConversations(e.target.value);
      });
    }

    window.addEventListener('beforeunload', () => {
      if (this.currentUserId) {
        ChatService.setUserOffline(this.currentUserId);
      }
    });
  },

  // Wait for auth state
  waitForAuth() {
    console.log('⏳ Waiting for auth state...');
    
    this.authUnsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log('✅ Auth ready! User:', user.uid);
        this.currentUserId = user.uid;
        
        // Set online status
        await ChatService.setUserOnline(user.uid);
        
        // Load current user data
        await this.loadCurrentUser();
        
        // Load all users FIRST before initializing chat
        await this.loadAllUsers();
        
        // Then initialize chat
        this.initFirebaseChat();
        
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
        this.updateSidebar(result.data);
      }
    } catch (error) {
      console.error('❌ Error loading current user:', error);
    }
  },

  // Update sidebar with user data
  updateSidebar(userData) {
    const sidebarName = document.getElementById('sidebarName');
    if (sidebarName) {
      sidebarName.textContent = userData.displayName || 'User';
    }
    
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
    
    const sidebarStatus = document.getElementById('sidebarStatus');
    if (sidebarStatus) {
      sidebarStatus.textContent = userData.verified ? 'Trusted Member' : 'Member';
    }
    
    console.log('✅ Sidebar updated');
  },

  // Load all users - FIXED
  async loadAllUsers() {
    console.log(' Loading all users...');
    try {
      const result = await UserService.getAllUsers(this.currentUserId);
      if (result.success && result.data) {
        this.allUsers = result.data;
        console.log(`✅ Loaded ${this.allUsers.length} users:`, this.allUsers.map(u => u.displayName));
        
        // Render immediately after users loaded
        if (!this.isInitialized) {
          this.renderConversationsList();
        }
      } else {
        console.warn('⚠️ No users found');
      }
    } catch (error) {
      console.error('❌ Error loading users:', error);
    }
  },

  // Initialize Firebase Chat - FIXED
  initFirebaseChat() {
    console.log(' Initializing Firebase Chat...');
    
    // Listen to conversations
    this.conversationsUnsubscribe = ChatService.getUserConversations(
      this.currentUserId,
      (conversations) => {
        console.log('💬 Conversations updated:', conversations.length);
        this.conversations = conversations;
        this.isInitialized = true;
        this.renderConversationsList();
      }
    );
  },

  // Render conversations list - FIXED
  renderConversationsList() {
    if (!this.conversationList) {
      console.error('❌ conversationList element not found!');
      return;
    }

    console.log('📋 Rendering conversations list...');
    console.log('  Conversations:', this.conversations.length);
    console.log('  All Users:', this.allUsers.length);

    // Get users that user has chatted with
    const chattedUserIds = this.conversations.map(conv => 
      conv.participants.find(id => id !== this.currentUserId)
    );

    console.log('  Chatted User IDs:', chattedUserIds);

    // Get users that user hasn't chatted with yet
    const newUsers = this.allUsers.filter(user => 
      !chattedUserIds.includes(user.uid)
    );

    console.log('  New Users:', newUsers.length);

    // Empty state
    if (this.conversations.length === 0 && newUsers.length === 0) {
      console.log('  ⚠️ No conversations and no users');
      this.conversationList.innerHTML = `
        <div class="empty-conversations">
          <i class="las la-users"></i>
          <h3>No users found</h3>
          <p>Go to Discover Skills to find learning partners!</p>
          <button class="btn btn-primary btn-sm" onclick="window.location.href='../discover/index.html'" style="margin-top: 16px; cursor: pointer;">
            <i class="las la-search"></i> Discover Users
          </button>
        </div>
      `;
      return;
    }

    let html = '';

    // Existing conversations
    if (this.conversations.length > 0) {
      html += `<div class="conversations-section-title">Recent Chats</div>`;
      
      html += this.conversations.map(conv => {
        const partnerId = conv.participants.find(id => id !== this.currentUserId);
        const partner = this.allUsers.find(u => u.uid === partnerId);
        const unread = conv.unreadCount?.[this.currentUserId] || 0;
        const time = ChatService.formatTimestamp(conv.lastMessageAt);
        const initials = partner ? this.getUserInitials(partner.displayName) : '??';
        
        return `
          <div class="conversation-item ${this.currentConversation?.id === conv.id ? 'active' : ''}"
               data-id="${conv.id}" data-partner="${partnerId}">
            <div class="conv-avatar">
              ${initials}
              <div class="online-dot"></div>
            </div>
            <div class="conv-info">
              <div class="conv-header">
                <span class="conv-name">${partner?.displayName || 'Unknown'}</span>
                <span class="conv-time">${time}</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="conv-preview">${conv.lastMessage || 'No messages yet'}</span>
                ${unread > 0 ? `<span class="conv-badge">${unread}</span>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // New users
    if (newUsers.length > 0) {
      html += `<div class="conversations-section-title">Start New Chat</div>`;
      
      html += newUsers.map(partner => {
        const initials = this.getUserInitials(partner.displayName);
        return `
          <div class="conversation-item new-user" data-uid="${partner.uid}">
            <div class="conv-avatar">
              ${initials}
            </div>
            <div class="conv-info">
              <div class="conv-header">
                <span class="conv-name">${partner.displayName || 'Unknown'}</span>
              </div>
              <div>
                <span class="conv-preview" style="color: var(--brand-primary, #3b82f6);">
                  <i class="las la-plus-circle"></i> Start conversation
                </span>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    this.conversationList.innerHTML = html;
    console.log('✅ Conversations list rendered');

    // Bind click events
    this.conversationList.querySelectorAll('.conversation-item:not(.new-user)').forEach(item => {
      item.addEventListener('click', () => {
        const convId = item.dataset.id;
        this.openConversation(convId);
      });
    });

    this.conversationList.querySelectorAll('.conversation-item.new-user').forEach(item => {
      item.addEventListener('click', async () => {
        const partnerUid = item.dataset.uid;
        await this.startNewConversation(partnerUid);
      });
    });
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

  // Start new conversation
  async startNewConversation(partnerUid) {
    if (!this.currentUserId) {
      alert('Please login to start a chat!');
      return;
    }
    
    if (partnerUid === this.currentUserId) {
      alert('You cannot chat with yourself!');
      return;
    }

    console.log('💬 Starting new conversation with:', partnerUid);
    
    try {
      const result = await ChatService.getOrCreateConversation(this.currentUserId, partnerUid);
      
      if (result.success) {
        console.log('✅ Conversation created:', result.conversationId);
        this.conversations.push(result.data);
        this.renderConversationsList();
        this.openConversation(result.conversationId);
      } else {
        console.error('❌ Failed to create conversation:', result.error);
        alert('Failed to start conversation');
      }
    } catch (error) {
      console.error('❌ Error starting conversation:', error);
      alert('Error: ' + error.message);
    }
  },

  // Open conversation
  async openConversation(convId) {
    if (this.messagesUnsubscribe) this.messagesUnsubscribe();
    if (this.typingUnsubscribe) this.typingUnsubscribe();

    const conv = this.conversations.find(c => c.id === convId);
    if (!conv) return;

    this.currentConversation = conv;
    
    if (this.currentUserId) {
      await ChatService.markAsRead(convId, this.currentUserId);
    }

    this.renderConversationsList();
    this.renderChatArea(conv);

    this.messagesUnsubscribe = ChatService.getMessages(convId, (messages) => {
      console.log('📨 Messages updated:', messages.length);
      this.messages = messages;
      this.renderMessages(messages);
    });

    this.typingUnsubscribe = ChatService.listenTyping(convId, (typing) => {
      this.renderTypingIndicator(typing);
    });
  },

  // Render chat area
  renderChatArea(conv) {
    if (!this.chatMain) return;

    const partnerId = conv.participants.find(id => id !== this.currentUserId);
    const partner = this.allUsers.find(u => u.uid === partnerId);
    const initials = partner ? this.getUserInitials(partner.displayName) : '??';

    this.chatMain.innerHTML = `
      <div class="chat-header">
        <div class="chat-header-info">
          <div class="conv-avatar" style="width: 40px; height: 40px; font-size: 14px;">
            ${initials}
            <div class="online-dot"></div>
          </div>
          <div>
            <h3>${partner?.displayName || 'Unknown User'}</h3>
            <p id="partnerStatus" style="color: var(--success, #22c55e); font-size: 13px;">● Online</p>
          </div>
        </div>
        <div class="chat-header-actions">
          <button class="icon-btn" title="Voice Call">
            <i class="las la-phone"></i>
          </button>
          <button class="icon-btn" title="Video Call">
            <i class="las la-video"></i>
          </button>
          <button class="icon-btn" title="More">
            <i class="las la-ellipsis-v"></i>
          </button>
        </div>
      </div>

      <div class="messages-area" id="messagesArea"></div>

      <div class="typing-indicator" id="typingIndicator" style="display: none;">
        <div class="typing-dots">
          <span></span><span></span><span></span>
        </div>
        <span>${partner?.displayName || 'Partner'} is typing...</span>
      </div>

      <div class="chat-input-area">
        <div class="file-preview" id="filePreview" style="display: none;"></div>
        <div class="chat-input-wrapper">
          <div class="input-actions">
            <button class="input-btn" title="Attach file" id="attachBtn">
              <i class="las la-paperclip"></i>
            </button>
            <button class="input-btn" title="Emoji">
              <i class="las la-smile"></i>
            </button>
          </div>
          <input type="text" class="chat-input" id="messageInput" placeholder="Type a message...">
          <button class="input-btn send-btn" id="sendBtn" title="Send">
            <i class="las la-paper-plane"></i>
          </button>
        </div>
      </div>
    `;

    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const attachBtn = document.getElementById('attachBtn');

    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && messageInput.value.trim()) {
          this.sendMessage(messageInput.value.trim());
        }
      });

      messageInput.addEventListener('input', () => {
        this.handleTyping(conv.id);
      });
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        if (messageInput && messageInput.value.trim()) {
          this.sendMessage(messageInput.value.trim());
        }
      });
    }

    if (attachBtn) {
      attachBtn.addEventListener('click', () => {
        if (this.fileInput) this.fileInput.click();
      });
    }
  },

  // Render messages
  renderMessages(messages) {
    const messagesArea = document.getElementById('messagesArea');
    if (!messagesArea) return;

    if (messages.length === 0) {
      messagesArea.innerHTML = `
        <div class="empty-messages">
          <i class="las la-comment-dots"></i>
          <p>No messages yet. Start the conversation!</p>
        </div>
      `;
      return;
    }

    messagesArea.innerHTML = messages.map(msg => this.renderMessage(msg)).join('');
    messagesArea.scrollTop = messagesArea.scrollHeight;
  },

  // Render single message
  renderMessage(msg) {
    const isSent = msg.senderId === this.currentUserId;
    const time = ChatService.formatTime(msg.createdAt);
    
    let fileHtml = '';
    if (msg.fileUrl) {
      const isImage = msg.fileUrl.startsWith('data:image/');
      
      if (isImage) {
        fileHtml = `
          <div class="message-image">
            <img src="${msg.fileUrl}" alt="Shared image" class="chat-image" onclick="MessagesPage.openImageModal('${msg.fileUrl}')">
          </div>
        `;
      } else {
        fileHtml = `
          <div class="message-file">
            <i class="las la-file"></i>
            <span class="file-name">Attachment</span>
          </div>
        `;
      }
    }

    return `
      <div class="message ${isSent ? 'sent' : ''}">
        ${!isSent ? `<div class="message-avatar">?</div>` : ''}
        <div class="message-content">
          ${fileHtml}
          ${msg.text ? `<div class="message-bubble">${this.escapeHtml(msg.text)}</div>` : ''}
          <div class="message-time">
            ${time}
            ${isSent && msg.read ? '<span class="read-status">✓✓</span>' : ''}
            ${isSent && !msg.read ? '<span>✓</span>' : ''}
          </div>
        </div>
      </div>
    `;
  },

  // Send message
  async sendMessage(text) {
    if (!this.currentConversation) return;

    const messageInput = document.getElementById('messageInput');
    if (messageInput) messageInput.value = '';

    ChatService.setTyping(this.currentConversation.id, this.currentUserId, false);

    let fileUrl = null;
    
    if (this.pendingFile) {
      try {
        fileUrl = await this.convertFileToBase64(this.pendingFile);
        console.log('✅ File converted to base64');
      } catch (error) {
        console.error('❌ Error converting file:', error);
        alert('Gagal mengupload gambar. Coba lagi.');
        this.removeFile();
        return;
      }
    }

    const result = await ChatService.sendMessage(
      this.currentConversation.id,
      this.currentUserId,
      text,
      fileUrl
    );

    if (result.success) {
      console.log('✅ Message sent:', result.messageId);
    } else {
      console.error('❌ Send message error:', result.error);
      alert('Failed to send message');
    }

    this.removeFile();
  },

  // Handle typing indicator
  handleTyping(convId) {
    if (this.typingTimeout) clearTimeout(this.typingTimeout);

    ChatService.setTyping(convId, this.currentUserId, true);

    this.typingTimeout = setTimeout(() => {
      ChatService.setTyping(convId, this.currentUserId, false);
    }, 2000);
  },

  // Render typing indicator
  renderTypingIndicator(typing) {
    const indicator = document.getElementById('typingIndicator');
    if (!indicator) return;

    const partnerId = this.currentConversation?.participants.find(id => id !== this.currentUserId);
    const isPartnerTyping = typing && typing[partnerId];

    indicator.style.display = isPartnerTyping ? 'flex' : 'none';
  },

  // Initialize file upload
  initFileUpload() {
    this.fileInput = document.createElement('input');
    this.fileInput.type = 'file';
    this.fileInput.accept = 'image/*';
    this.fileInput.style.display = 'none';
    document.body.appendChild(this.fileInput);

    this.fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) this.handleFileSelect(file);
    });
  },

  // Handle file select
  handleFileSelect(file) {
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('File terlalu besar! Maksimal 5MB.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Hanya file gambar yang diperbolehkan!');
      return;
    }

    this.pendingFile = file;
    this.showFilePreview(file);
  },

  // Show file preview
  showFilePreview(file) {
    const preview = document.getElementById('filePreview');
    if (!preview) return;

    preview.style.display = 'block';
    
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.innerHTML = `
        <div class="file-preview-content">
          <div class="image-preview-wrapper">
            <img src="${e.target.result}" alt="Preview" class="preview-image">
          </div>
          <div class="file-info">
            <span class="file-name">${file.name}</span>
            <span class="file-size">${this.formatFileSize(file.size)}</span>
          </div>
          <button class="remove-file" onclick="MessagesPage.removeFile()">
            <i class="las la-times"></i>
          </button>
        </div>
      `;
    };
    reader.readAsDataURL(file);
  },

  // Remove file
  removeFile() {
    this.pendingFile = null;
    const preview = document.getElementById('filePreview');
    if (preview) preview.style.display = 'none';
    if (this.fileInput) this.fileInput.value = '';
  },

  // Convert file to base64
  async convertFileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.onabort = () => reject(new Error('File read aborted'));
      reader.readAsDataURL(file);
    });
  },

  // Open image modal
  openImageModal(imageUrl) {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease;
    `;
    
    modal.innerHTML = `
      <div style="position: relative; max-width: 90%; max-height: 90%;">
        <img src="${imageUrl}" alt="Full size" style="max-width: 100%; max-height: 90vh; border-radius: 8px;">
        <button onclick="this.closest('.image-modal').remove()" style="
          position: absolute;
          top: -40px;
          right: 0;
          background: none;
          border: none;
          color: white;
          font-size: 32px;
          cursor: pointer;
          padding: 8px;
        ">
          <i class="las la-times"></i>
        </button>
        <a href="${imageUrl}" download="shared-image.png" style="
          position: absolute;
          bottom: -40px;
          right: 0;
          background: var(--brand-primary, #3b82f6);
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 14px;
        ">
          <i class="las la-download"></i> Download
        </a>
      </div>
    `;
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    document.body.appendChild(modal);
  },

  // Format file size
  formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  },

  // Helper: Escape HTML
  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  // Filter conversations
  filterConversations(query) {
    this.renderConversationsList();
  }
};

// Cleanup
window.addEventListener('beforeunload', () => {
  if (MessagesPage.authUnsubscribe) MessagesPage.authUnsubscribe();
  if (MessagesPage.conversationsUnsubscribe) MessagesPage.conversationsUnsubscribe();
  if (MessagesPage.messagesUnsubscribe) MessagesPage.messagesUnsubscribe();
  if (MessagesPage.typingUnsubscribe) MessagesPage.typingUnsubscribe();
  if (MessagesPage.statusUnsubscribe) MessagesPage.statusUnsubscribe();
});

document.addEventListener('DOMContentLoaded', () => {
  MessagesPage.init();
});

window.MessagesPage = MessagesPage;

export default MessagesPage;