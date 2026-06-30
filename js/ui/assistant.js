/* ==========================================================
SkillSwap V2
Component : Assistant (AI Widget)
Version   : 1.0
========================================================== */
export default class Assistant {
  static initialize() {
    const assistantBtn = document.querySelector('.assistant-toggle');
    const assistantPanel = document.querySelector('.assistant-panel');

    if (assistantBtn && assistantPanel) {
      assistantBtn.addEventListener('click', () => {
        Assistant.toggle(assistantPanel);
      });
    }
  }

  static toggle(panel) {
    panel.classList.toggle('active');
  }

  static open(panel) {
    panel.classList.add('active');
  }

  static close(panel) {
    panel.classList.remove('active');
  }

  static createAssistant() {
    const wrapper = document.createElement('div');
    wrapper.className = 'assistant-widget';

    wrapper.innerHTML = `
      <button class="assistant-toggle">
        <span>🤖</span>
      </button>
      <div class="assistant-panel">
        <div class="assistant-header">
          <h3>AI Assistant</h3>
          <button class="assistant-close">&times;</button>
        </div>
        <div class="assistant-body">
          <p>How can I help you today?</p>
        </div>
        <div class="assistant-footer">
          <input type="text" placeholder="Ask me anything..." class="assistant-input">
          <button class="btn btn-primary btn-sm">Send</button>
        </div>
      </div>
    `;

    const toggle = wrapper.querySelector('.assistant-toggle');
    const panel = wrapper.querySelector('.assistant-panel');
    const close = wrapper.querySelector('.assistant-close');

    toggle.addEventListener('click', () => {
      Assistant.toggle(panel);
    });

    close.addEventListener('click', () => {
      Assistant.close(panel);
    });

    return wrapper;
  }
}