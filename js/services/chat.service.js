/* ==========================================================
SkillSwap V2
Chat Service (Firestore Real-time Messaging)
Version: 1.0
========================================================== */

import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { db } from "../firebase/firebase-config.js";

const ChatService = {
  // Get or create conversation between 2 users
  async getOrCreateConversation(userId1, userId2) {
    try {
      console.log('🔍 Looking for conversation between:', userId1, 'and', userId2);
      
      // Check if conversation exists
      const conversationsRef = collection(db, "conversations");
      const q = query(
        conversationsRef,
        where("participants", "array-contains", userId1)
      );
      
      const snapshot = await getDocs(q);
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        if (data.participants.includes(userId2)) {
          console.log('✅ Found existing conversation:', docSnap.id);
          return { 
            success: true, 
            conversationId: docSnap.id,
            data: { id: docSnap.id, ...data }
          };
        }
      }
      
      // Create new conversation
      console.log('📝 Creating new conversation...');
      const newConv = {
        participants: [userId1, userId2],
        lastMessage: "",
        lastMessageAt: serverTimestamp(),
        unreadCount: { [userId1]: 0, [userId2]: 0 },
        createdAt: serverTimestamp()
      };
      
      const convRef = await addDoc(conversationsRef, newConv);
      console.log('✅ New conversation created:', convRef.id);
      
      return { 
        success: true, 
        conversationId: convRef.id,
        data: { id: convRef.id, ...newConv }
      };
    } catch (error) {
      console.error("❌ Get/create conversation error:", error);
      return { success: false, error: error.message };
    }
  },

  // Get all conversations for a user (real-time)
  getUserConversations(userId, callback) {
    try {
      const conversationsRef = collection(db, "conversations");
      const q = query(
        conversationsRef,
        where("participants", "array-contains", userId),
        orderBy("lastMessageAt", "desc")
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const conversations = [];
        snapshot.forEach(docSnap => {
          conversations.push({ id: docSnap.id, ...docSnap.data() });
        });
        callback(conversations);
      });

      return unsubscribe;
    } catch (error) {
      console.error("Get conversations error:", error);
      return null;
    }
  },

  // Send message
  async sendMessage(conversationId, senderId, text, fileUrl = null) {
    try {
      const messageData = {
        senderId: senderId,
        text: text,
        fileUrl: fileUrl,
        read: false,
        createdAt: serverTimestamp()
      };

      const messagesRef = collection(db, "conversations", conversationId, "messages");
      const msgRef = await addDoc(messagesRef, messageData);

      const convRef = doc(db, "conversations", conversationId);
      await updateDoc(convRef, {
        lastMessage: text,
        lastMessageAt: serverTimestamp()
      });

      return { 
        success: true, 
        messageId: msgRef.id,
        data: { id: msgRef.id, ...messageData }
      };
    } catch (error) {
      console.error("Send message error:", error);
      return { success: false, error: error.message };
    }
  },

  // Get messages (real-time)
  getMessages(conversationId, callback) {
    try {
      const messagesRef = collection(db, "conversations", conversationId, "messages");
      const q = query(messagesRef, orderBy("createdAt", "asc"));

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const messages = [];
        snapshot.forEach(docSnap => {
          messages.push({ id: docSnap.id, ...docSnap.data() });
        });
        callback(messages);
      });

      return unsubscribe;
    } catch (error) {
      console.error("Get messages error:", error);
      return null;
    }
  },

  // Mark messages as read
  async markAsRead(conversationId, userId) {
    try {
      const convRef = doc(db, "conversations", conversationId);
      const unreadPath = `unreadCount.${userId}`;
      
      await updateDoc(convRef, {
        [unreadPath]: 0
      });

      return { success: true };
    } catch (error) {
      console.error("Mark as read error:", error);
      return { success: false, error: error.message };
    }
  },

  // Set user online
  async setUserOnline(userId) {
    try {
      const userRef = doc(db, "users", userId);
      await setDoc(userRef, {
        onlineStatus: "online",
        lastSeen: serverTimestamp()
      }, { merge: true });

      return { success: true };
    } catch (error) {
      console.error("Set online error:", error);
      return { success: false, error: error.message };
    }
  },

  // Set user offline
  async setUserOffline(userId) {
    try {
      const userRef = doc(db, "users", userId);
      await setDoc(userRef, {
        onlineStatus: "offline",
        lastSeen: serverTimestamp()
      }, { merge: true });

      return { success: true };
    } catch (error) {
      console.error("Set offline error:", error);
      return { success: false, error: error.message };
    }
  },

  // Listen to typing status
  listenTyping(conversationId, callback) {
    try {
      const convRef = doc(db, "conversations", conversationId);
      
      const unsubscribe = onSnapshot(convRef, (docSnap) => {
        if (docSnap.exists()) {
          callback(docSnap.data().typing || {});
        }
      });

      return unsubscribe;
    } catch (error) {
      console.error("Listen typing error:", error);
      return null;
    }
  },

  // Set typing status
  async setTyping(conversationId, userId, isTyping) {
    try {
      const convRef = doc(db, "conversations", conversationId);
      const typingPath = `typing.${userId}`;
      
      await updateDoc(convRef, {
        [typingPath]: isTyping ? serverTimestamp() : null
      });

      return { success: true };
    } catch (error) {
      console.error("Set typing error:", error);
      return { success: false, error: error.message };
    }
  },

  // Format timestamp
  formatTimestamp(timestamp) {
    if (!timestamp) return 'Just now';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  },

  // Format time (HH:MM)
  formatTime(timestamp) {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  }
};

export default ChatService;