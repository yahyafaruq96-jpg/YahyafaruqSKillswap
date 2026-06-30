/* ==========================================================
SkillSwap V2
Component : Loading
Version   : 1.0
========================================================== */
export default class Loading {
  static show(message = 'Loading...') {
    let loadingScreen = document.querySelector('.loading-screen');

    if (!loadingScreen) {
      loadingScreen = document.createElement('div');
      loadingScreen.className = 'loading-screen';
      document.body.appendChild(loadingScreen);
    }

    loadingScreen.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <p class="loading-text">${message}</p>
      </div>
    `;

    loadingScreen.classList.remove('loading-hidden');
  }

  static hide() {
    const loadingScreen = document.querySelector('.loading-screen');
    if (loadingScreen) {
      loadingScreen.classList.add('loading-hidden');
    }
  }

  static showInline(container, message = 'Loading...') {
    container.innerHTML = `
      <div class="loading">
        <div class="spinner spinner-sm"></div>
        <p class="loading-text">${message}</p>
      </div>
    `;
  }

  static hideInline(container) {
    container.innerHTML = '';
  }
}