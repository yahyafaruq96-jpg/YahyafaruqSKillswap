/* ==========================================================
SkillSwap V2
Page: Landing Logic
Version   : 3.0
========================================================== */

const LandingPage = {
  init() {
    this.initNavbar();
    this.initScrollSpy();
    this.initSmoothScroll();
    this.initRevealAnimation();
    this.initSectionAnimation();
    this.initCounters();
    this.initProgressBars();
    this.initHeroInteraction();
    this.initCardInteraction();
    this.initButtonEffects();
  },

  initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let lastScroll = 0;

    const handleScroll = () => {
      const currentScroll = window.scrollY;

      navbar.style.background = currentScroll > 50
        ? 'rgba(10, 10, 10, 0.82)'
        : 'rgba(10, 10, 10, 0.55)';

      navbar.style.backdropFilter = currentScroll > 50
        ? 'blur(24px)'
        : 'blur(20px)';

      navbar.style.borderBottom = currentScroll > 50
        ? '1px solid rgba(255,255,255,0.08)'
        : '1px solid transparent';

      navbar.style.boxShadow = currentScroll > 50
        ? '0 10px 30px rgba(0, 0, 0, 0.25)'
        : 'none';

      navbar.style.transform = currentScroll > lastScroll && currentScroll > 120
        ? 'translateY(-100%)'
        : 'translateY(0)';

      lastScroll = currentScroll;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  },

  initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const links = document.querySelectorAll('.nav-link');

    if (!sections.length || !links.length) return;

    const setActiveLink = () => {
      let current = '';

      sections.forEach((section) => {
        const top = section.offsetTop - 140;
        const height = section.offsetHeight;

        if (window.scrollY >= top && window.scrollY < top + height) {
          current = section.id;
        }
      });

      links.forEach((link) => {
        link.classList.remove('active');

        if (link.getAttribute('href') === `#${current}`) {
          link.classList.add('active');
        }
      });
    };

    window.addEventListener('scroll', setActiveLink, { passive: true });
    setActiveLink();
  },

  initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const id = anchor.getAttribute('href');

        if (!id || id === '#') return;

        const target = document.querySelector(id);

        if (!target) return;

        event.preventDefault();

        window.scrollTo({
          top: target.offsetTop - 80,
          behavior: 'smooth'
        });
      });
    });
  },

  initRevealAnimation() {
    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger');

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -80px 0px'
    });

    elements.forEach((element) => observer.observe(element));
  },

  initSectionAnimation() {
    const sections = document.querySelectorAll('section, .section');

    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, {
      threshold: 0.25
    });

    sections.forEach((section) => observer.observe(section));
  },

  initCounters() {
    const counters = document.querySelectorAll('.counter');

    if (!counters.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    counters.forEach((counter) => {
      const rawText = counter.textContent.trim();
      const match = rawText.match(/(\d+(?:\.\d+)?)([KkMm]?)([%+]?)/);

      if (!match) return;

      const target = Number(match[1]);
      const suffix = `${match[2] || ''}${match[3] || ''}`;

      if (reducedMotion) {
        counter.textContent = `${target}${suffix}`;
        return;
      }

      const duration = 1200;
      const startTime = performance.now();

      const animate = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.round(target * eased);

        counter.textContent = `${currentValue}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          counter.textContent = `${target}${suffix}`;
        }
      };

      requestAnimationFrame(animate);
    });
  },

  initProgressBars() {
    const bars = document.querySelectorAll('.progress-fill');

    if (!bars.length) return;

    bars.forEach((bar) => {
      const value = Number(bar.dataset.progress || 0);

      if (!value) return;

      bar.style.transition = 'width 0.8s ease';

      requestAnimationFrame(() => {
        bar.style.width = `${Math.min(value, 100)}%`;
      });
    });
  },

  initHeroInteraction() {
    const hero = document.querySelector('.hero');
    const visual = document.querySelector('.hero-visual');

    if (!hero || !visual) return;

    hero.addEventListener('mousemove', (event) => {
      const rect = hero.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

      visual.style.transform = `perspective(1000px) rotateY(${offsetX * 6}deg) rotateX(${offsetY * -6}deg) translate3d(${offsetX * 10}px, ${offsetY * 10}px, 0)`;
    });

    hero.addEventListener('mouseleave', () => {
      visual.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) translate3d(0, 0, 0)';
    });
  },

  initCardInteraction() {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
        const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

        card.style.transform = `translateY(-6px) rotateX(${offsetY * -3}deg) rotateY(${offsetX * 3}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  },

  initButtonEffects() {
    document.querySelectorAll('button, .btn, .nav-link').forEach((element) => {
      element.addEventListener('mouseenter', () => {
        element.classList.add('hover-glow');
      });

      element.addEventListener('mouseleave', () => {
        element.classList.remove('hover-glow');
      });
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  LandingPage.init();
});

export default LandingPage;