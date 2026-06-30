/* ==========================================================
SkillSwap V2
Page: Authentication Logic (with Firebase + User Data)
Version: 2.2
========================================================== */

import AuthService from "../services/auth.service.js";
import { 
  doc, 
  setDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebase/firebase-config.js";

const AuthPage = {
  init() {
    this.initPasswordToggle();
    this.initLoginForm();
    this.initRegisterForm();
  },

  initPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.toggle-password');
    if (!toggleButtons.length) return;

    toggleButtons.forEach(button => {
      button.addEventListener('click', () => {
        const input = button.previousElementSibling;
        if (!input) return;

        const isPassword = input.getAttribute('type') === 'password';
        input.setAttribute('type', isPassword ? 'text' : 'password');
        button.style.color = isPassword ? 'var(--brand-primary)' : 'var(--text-muted)';
      });
    });
  },

  initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    if (emailInput) {
      emailInput.addEventListener('input', () => this.validateEmail(emailInput));
      emailInput.addEventListener('blur', () => this.validateEmail(emailInput, true));
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      if (!email || !password) {
        this.showToast('Email dan password harus diisi', 'error');
        return;
      }

      if (!this.isValidEmail(email)) {
        this.showToast('Format email tidak valid', 'error');
        return;
      }

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.textContent = 'Signing in...';
        submitBtn.disabled = true;
      }

      try {
        const result = await AuthService.login(email, password);

        if (result.success) {
          this.showToast('Login berhasil!', 'success');
          setTimeout(() => {
            window.location.href = '../workspace/index.html';
          }, 1000);
        } else {
          this.showToast(result.error, 'error');
        }
      } catch (error) {
        this.showToast('Terjadi kesalahan: ' + error.message, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.textContent = 'Sign In';
          submitBtn.disabled = false;
        }
      }
    });
  },

  initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    const nameInput = document.getElementById('fullname');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');

    if (emailInput) {
      emailInput.addEventListener('input', () => this.validateEmail(emailInput));
    }

    if (passwordInput) {
      passwordInput.addEventListener('input', () => {
        this.checkPasswordStrength(passwordInput.value);
        if (confirmInput) {
          this.validateConfirmPassword(passwordInput, confirmInput);
        }
      });
    }

    if (confirmInput && passwordInput) {
      confirmInput.addEventListener('input', () => {
        this.validateConfirmPassword(passwordInput, confirmInput);
      });
    }

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const fullName = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';
      const confirmPassword = confirmInput ? confirmInput.value : '';

      console.log('📝 Form values:', { fullName, email, passwordLength: password.length });

      if (!fullName) {
        this.showToast('Nama lengkap harus diisi', 'error');
        return;
      }

      if (!email) {
        this.showToast('Email harus diisi', 'error');
        return;
      }

      if (!this.isValidEmail(email)) {
        this.showToast('Format email tidak valid', 'error');
        return;
      }

      if (!password) {
        this.showToast('Password harus diisi', 'error');
        return;
      }

      if (password.length < 8) {
        this.showToast('Password minimal 8 karakter', 'error');
        return;
      }

      if (password !== confirmPassword) {
        this.showToast('Password dan konfirmasi password tidak cocok', 'error');
        return;
      }

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.textContent = 'Creating account...';
        submitBtn.disabled = true;
      }

      try {
        const result = await AuthService.register(email, password, fullName);

        if (result.success) {
          console.log('✅ Registration successful:', result.user);
          
          // SIMPAN DATA USER KE FIRESTORE
          const saveResult = await this.saveUserDataToFirestore(result.user.uid, fullName, email);
          
          if (saveResult.success) {
            console.log('✅ User data saved to Firestore');
          } else {
            console.warn('⚠️ Failed to save user data:', saveResult.error);
          }
          
          this.showToast('Akun berhasil dibuat!', 'success');
          setTimeout(() => {
            window.location.href = '../workspace/index.html';
          }, 1000);
        } else {
          this.showToast(result.error, 'error');
        }
      } catch (error) {
        console.error('❌ Registration error:', error);
        this.showToast('Terjadi kesalahan: ' + error.message, 'error');
      } finally {
        if (submitBtn) {
          submitBtn.textContent = 'Create Account';
          submitBtn.disabled = false;
        }
      }
    });
  },

  // ============ SIMPAN USER DATA KE FIRESTORE ============
  async saveUserDataToFirestore(uid, fullName, email) {
    try {
      console.log('💾 Saving user data to Firestore...');
      console.log('  UID:', uid);
      console.log('  Name:', fullName);
      console.log('  Email:', email);
      
      const userRef = doc(db, "users", uid);
      
      const userData = {
        uid: uid,
        displayName: fullName,
        email: email,
        photoURL: null,
        bio: '',
        title: '',
        location: '',
        skills: [],
        trustScore: 0,
        sessionsCompleted: 0,
        averageRating: 0,
        learningPartners: 0,
        verified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(userRef, userData);
      console.log('✅ User data saved successfully!');
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error saving user data:', error);
      console.error('  Code:', error.code);
      console.error('  Message:', error.message);
      return { success: false, error: error.message };
    }
  },

  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  validateEmail(input, showError) {
    if (!input) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(input.value);
    const isEmpty = input.value.trim() === '';

    input.classList.remove('valid', 'invalid');

    if (isEmpty) return false;

    if (isValid) {
      input.classList.add('valid');
    } else if (showError) {
      input.classList.add('invalid');
    }
    return isValid;
  },

  validateConfirmPassword(passwordInput, confirmInput) {
    if (!passwordInput || !confirmInput) return false;

    const isMatch = passwordInput.value === confirmInput.value;
    const isEmpty = confirmInput.value === '';

    confirmInput.classList.remove('valid', 'invalid');

    if (isEmpty) return false;

    if (isMatch) {
      confirmInput.classList.add('valid');
    } else {
      confirmInput.classList.add('invalid');
    }
    return isMatch;
  },

  calculateStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  },

  checkPasswordStrength(password) {
    const strength = this.calculateStrength(password);
    const bars = document.querySelectorAll('.strength-bar');
    const text = document.querySelector('.strength-text');
    const requirements = document.querySelectorAll('.password-requirements li');

    if (bars.length > 0) {
      bars.forEach((bar, index) => {
        bar.className = 'strength-bar';
        if (password.length > 0 && index < strength) {
          if (strength <= 1) bar.classList.add('weak');
          else if (strength === 2) bar.classList.add('medium');
          else bar.classList.add('strong');
        }
      });
    }

    if (text) {
      if (password.length === 0) {
        text.textContent = 'Kekuatan Password';
        text.style.color = 'var(--text-muted)';
      } else if (strength <= 1) {
        text.textContent = 'Lemah';
        text.style.color = 'var(--danger)';
      } else if (strength === 2) {
        text.textContent = 'Sedang';
        text.style.color = 'var(--warning)';
      } else if (strength === 3) {
        text.textContent = 'Kuat';
        text.style.color = 'var(--success)';
      } else {
        text.textContent = 'Sangat Kuat';
        text.style.color = 'var(--success)';
      }
    }

    if (requirements.length > 0) {
      if (requirements[0]) requirements[0].classList.toggle('met', password.length >= 8);
      if (requirements[1]) requirements[1].classList.toggle('met', /[A-Z]/.test(password));
      if (requirements[2]) requirements[2].classList.toggle('met', /[0-9]/.test(password));
      if (requirements[3]) requirements[3].classList.toggle('met', /[^A-Za-z0-9]/.test(password));
    }
  },

  showToast(message, type) {
    if (typeof Toast !== 'undefined' && Toast.show) {
      Toast.show(message, type);
    } else {
      alert(message);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AuthPage.init();
});

export default AuthPage;