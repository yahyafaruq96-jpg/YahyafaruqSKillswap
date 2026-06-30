/* ==========================================================
SkillSwap V2
Component : Badge
Version   : 1.0
========================================================== */
export default class Badge {
  static initialize() {
    document.querySelectorAll('.badge').forEach(badge => {
      Badge.addHoverEffect(badge);
    });
  }

  static addHoverEffect(badge) {
    badge.addEventListener('mouseenter', () => {
      badge.classList.add('hover-lift');
    });

    badge.addEventListener('mouseleave', () => {
      badge.classList.remove('hover-lift');
    });
  }

  static createBadge(text, type = 'primary', options = {}) {
    const badge = document.createElement('span');
    badge.className = `badge badge-${type}`;
    badge.textContent = text;

    if (options.size) {
      badge.classList.add(`badge-${options.size}`);
    }

    if (options.glow) {
      badge.classList.add('badge-glow');
    }

    if (options.icon) {
      badge.innerHTML = `<i>${options.icon}</i>${text}`;
    }

    return badge;
  }

  static createSuccessBadge(text) {
    return Badge.createBadge(text, 'success', { glow: true });
  }

  static createWarningBadge(text) {
    return Badge.createBadge(text, 'warning');
  }

  static createDangerBadge(text) {
    return Badge.createBadge(text, 'danger');
  }
}