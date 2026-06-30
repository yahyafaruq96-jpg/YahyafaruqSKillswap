/* ==========================================================
SkillSwap V2
Component : Input
Version   : 1.0
========================================================== */
export default class Input {
  static initialize() {
    document.querySelectorAll('.input-field').forEach(input => {
      Input.addFocusEffect(input);
      Input.addValidation(input);
    });
  }

  static addFocusEffect(input) {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('input-focused');
    });

    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('input-focused');
    });
  }

  static addValidation(input) {
    input.addEventListener('input', () => {
      if (input.value.trim() !== '') {
        input.classList.add('input-valid');
        input.classList.remove('input-invalid');
      } else {
        input.classList.remove('input-valid');
      }
    });
  }

  static createInput(type = 'text', placeholder = '', options = {}) {
    const wrapper = document.createElement('div');
    wrapper.className = 'input-wrapper';

    const input = document.createElement('input');
    input.type = type;
    input.className = 'input-field';
    input.placeholder = placeholder;

    if (options.required) {
      input.required = true;
    }

    if (options.disabled) {
      input.disabled = true;
    }

    if (options.label) {
      const label = document.createElement('label');
      label.className = 'input-label';
      label.textContent = options.label;
      wrapper.appendChild(label);
    }

    wrapper.appendChild(input);

    if (options.error) {
      const error = document.createElement('span');
      error.className = 'input-error';
      error.textContent = options.error;
      wrapper.appendChild(error);
    }

    return wrapper;
  }
}