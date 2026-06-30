/* ==========================================================
SkillSwap V2
Theme Service (Dark/Light Mode Toggle)
Version: 1.0
========================================================== */

const ThemeService = {
  STORAGE_KEY: 'skillswap-theme',

  init() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY) || 'dark';
    this.applyTheme(savedTheme);
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.injectToggleButton());
    } else {
      this.injectToggleButton();
    }
  },

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.updateToggleButtonIcon(theme);
  },

  toggleTheme() {
    const currentTheme = this.getCurrentTheme();
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(newTheme);
  },

  getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  },

  updateToggleButtonIcon(theme) {
    const toggleBtn = document.querySelector('.theme-toggle');
    if (toggleBtn) {
      toggleBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
      toggleBtn.setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  },

  injectToggleButton() {
    if (document.querySelector('.theme-toggle')) return;

    const topbarActions = document.querySelector('.topbar-actions');
    if (!topbarActions) return;

    const currentTheme = this.getCurrentTheme();
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'icon-btn theme-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle theme');
    toggleBtn.innerHTML = currentTheme === 'dark' ? '☀️' : '🌙';

    toggleBtn.addEventListener('click', () => this.toggleTheme());

    const notifBtn = topbarActions.querySelector('[aria-label="Notifications"]');
    if (notifBtn) {
      topbarActions.insertBefore(toggleBtn, notifBtn);
    } else {
      topbarActions.appendChild(toggleBtn);
    }
  }
};

export default ThemeService;