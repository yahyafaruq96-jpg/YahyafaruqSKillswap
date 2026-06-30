/* ==========================================================
SkillSwap V2
Component : Card
Version   : 1.0
========================================================== */
export default class Card {
  static initialize() {
    document.querySelectorAll('.card').forEach(card => {
      Card.addHoverEffect(card);
      Card.addTiltEffect(card);
    });
  }

  static addHoverEffect(card) {
    card.addEventListener('mouseenter', () => {
      card.classList.add('hover-glow');
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('hover-glow');
    });
  }

  static addTiltEffect(card) {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.transform = `translateY(-8px) rotateX(${offsetY * -4}deg) rotateY(${offsetX * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  }

  static createCard(options = {}) {
    const card = document.createElement('div');
    card.className = 'card';

    const {
      title = '',
      subtitle = '',
      icon = '',
      content = '',
      hoverEffect = true,
      tiltEffect = true
    } = options;

    let html = '';

    if (icon) {
      html += `<div class="card-icon">${icon}</div>`;
    }

    if (title) {
      html += `<h3 class="card-title">${title}</h3>`;
    }

    if (subtitle) {
      html += `<p class="card-subtitle">${subtitle}</p>`;
    }

    if (content) {
      html += `<div class="card-content">${content}</div>`;
    }

    card.innerHTML = html;

    if (hoverEffect) {
      Card.addHoverEffect(card);
    }

    if (tiltEffect) {
      Card.addTiltEffect(card);
    }

    return card;
  }

  static createFeatureCard(title, subtitle, icon) {
    return Card.createCard({
      title: title,
      subtitle: subtitle,
      icon: icon,
      hoverEffect: true,
      tiltEffect: true
    });
  }

  static createStatCard(value, label) {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <h2 class="counter">${value}</h2>
      <p>${label}</p>
    `;

    Card.addHoverEffect(card);

    return card;
  }

  static createTestimonialCard(text, author) {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <p>${text}</p>
      <strong>— ${author}</strong>
    `;

    Card.addHoverEffect(card);

    return card;
  }

  static createSkillCard(skillName) {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `<h3>${skillName}</h3>`;

    Card.addHoverEffect(card);
    Card.addTiltEffect(card);

    return card;
  }

  static createHowItWorksCard(step, title, description) {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <h2>${step}</h2>
      <h3>${title}</h3>
      <p>${description}</p>
    `;

    Card.addHoverEffect(card);

    return card;
  }
}