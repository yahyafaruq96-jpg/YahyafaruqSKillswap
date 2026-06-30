/* ==========================================================
SkillSwap V2
Notification Service
Version: 1.0
========================================================== */

const NotificationService = {
  STORAGE_KEY: 'skillswap-notifications',
  MAX_NOTIFICATIONS: 50,
  notifications: [],

  // Initialize
  init() {
    this.notifications = this.loadNotifications();
    this.updateBadge();
  },

  // Tambah notifikasi baru
  add(notification) {
    const newNotif = {
      id: Date.now(),
      type: notification.type || 'info',
      title: notification.title,
      message: notification.message,
      icon: notification.icon || '🔔',
      timestamp: new Date().toISOString(),
      read: false
    };

    this.notifications.unshift(newNotif);

    if (this.notifications.length > this.MAX_NOTIFICATIONS) {
      this.notifications = this.notifications.slice(0, this.MAX_NOTIFICATIONS);
    }

    this.saveNotifications();
    this.updateBadge();

    return newNotif;
  },

  // Tandai notifikasi sebagai dibaca
  markAsRead(id) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveNotifications();
      this.updateBadge();
    }
  },

  // Tandai semua sebagai dibaca
  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.saveNotifications();
    this.updateBadge();
  },

  // Hapus satu notifikasi
  remove(id) {
    this.notifications = this.notifications.filter(n => n.id !== id);
    this.saveNotifications();
    this.updateBadge();
  },

  // Hapus semua
  clearAll() {
    this.notifications = [];
    this.saveNotifications();
    this.updateBadge();
  },

  // Dapatkan notifikasi belum dibaca
  getUnread() {
    return this.notifications.filter(n => !n.read);
  },

  // Update badge count
  updateBadge() {
    const unreadCount = this.getUnread().length;
    const badge = document.querySelector('.notification-dot');

    if (badge) {
      if (unreadCount > 0) {
        badge.style.display = 'block';
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
      } else {
        badge.style.display = 'none';
      }
    }
  },

  // Load dari localStorage
  loadNotifications() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  },

  // Save ke localStorage
  saveNotifications() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.notifications));
  },

  // Format time ago
  timeAgo(timestamp) {
    const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }
};

export default NotificationService;