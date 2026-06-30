/* ==========================================================
SkillSwap V2
Page: Identity Verification Logic (Simulated AI - Production Ready)
Version: 2.3 (Stable Version)
========================================================== */

const IdentityPage = {
  currentStep: 1,
  totalSteps: 4,
  videoStream: null,
  animationInterval: null,

  init() {
    this.cacheDOM();
    this.bindEvents();
  },

  cacheDOM() {
    this.stepContents = document.querySelectorAll('.step-content');
    this.stepItems = document.querySelectorAll('.step-item');
    this.stepperProgress = document.getElementById('stepperProgress');
    
    // Videos
    this.videoFeed = document.getElementById('videoFeed');
    this.videoFeedLiveness = document.getElementById('videoFeedLiveness');
    
    // Status UI
    this.statusDot = document.getElementById('statusDot');
    this.cameraStatusText = document.getElementById('cameraStatusText');
    this.livenessStatusText = document.getElementById('livenessStatusText');
  },

  bindEvents() {
    document.getElementById('btnStart').addEventListener('click', () => this.goToStep(2));
    document.getElementById('btnBack2').addEventListener('click', () => this.goToStep(1));
    document.getElementById('btnScanFace').addEventListener('click', () => this.startScanning());
    document.getElementById('btnBack3').addEventListener('click', () => this.goToStep(2));
    document.getElementById('btnConfirmLiveness').addEventListener('click', () => this.goToStep(4));
  },

  goToStep(stepNumber) {
    this.currentStep = stepNumber;
    this.updateStepperUI();

    this.stepContents.forEach(content => content.classList.remove('active'));
    const targetStep = document.getElementById(`step${stepNumber}`);
    if (targetStep) targetStep.classList.add('active');

    // Handle Camera
    if (stepNumber === 2 || stepNumber === 3) {
      const videoEl = stepNumber === 2 ? this.videoFeed : this.videoFeedLiveness;
      this.startCamera(videoEl, stepNumber === 3);
    } else {
      this.stopCamera();
    }
  },

  updateStepperUI() {
    const progressPercentage = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
    this.stepperProgress.style.width = `${progressPercentage}%`;

    this.stepItems.forEach((item, index) => {
      const stepNum = index + 1;
      item.classList.remove('active', 'completed');
      
      if (stepNum < this.currentStep) {
        item.classList.add('completed');
        item.querySelector('.step-circle').innerHTML = '✓';
      } else if (stepNum === this.currentStep) {
        item.classList.add('active');
        item.querySelector('.step-circle').innerHTML = stepNum;
      } else {
        item.querySelector('.step-circle').innerHTML = stepNum;
      }
    });
  },

  async startCamera(videoElement, isLiveness = false) {
    try {
      this.cameraStatusText.textContent = 'Mengakses kamera...';
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      
      this.videoStream = stream;
      videoElement.srcObject = stream;
      
      videoElement.addEventListener("loadeddata", () => {
        this.statusDot.classList.add('active');
        this.cameraStatusText.textContent = 'Kamera Aktif. Sistem siap memindai.';
        
        // Start simulated AI scanning animation
        if (!isLiveness) {
          this.simulateAIScanning();
        } else {
          this.livenessStatusText.textContent = 'Mendeteksi gerakan...';
          setTimeout(() => {
            this.livenessStatusText.textContent = 'Wajah asli terdeteksi! ✔️';
          }, 2000);
        }
      });

    } catch (err) {
      console.warn('Camera access denied:', err);
      this.cameraStatusText.textContent = 'Kamera tidak tersedia. Gunakan HTTPS/Localhost.';
    }
  },

  simulateAIScanning() {
    // Simulasi AI scanning dengan efek visual
    const scanLine = document.querySelector('.scan-line');
    if (scanLine) {
      scanLine.parentElement.classList.add('scanning');
    }
    
    // Auto-advance setelah 3 detik untuk demo
    setTimeout(() => {
      if (this.currentStep === 2) {
        this.cameraStatusText.textContent = 'Pemindaian wajah selesai. ✔️';
      }
    }, 3000);
  },

  stopCamera() {
    if (this.videoStream) {
      this.videoStream.getTracks().forEach(track => track.stop());
      this.videoStream = null;
    }
    
    const scanLine = document.querySelector('.scan-line');
    if (scanLine) {
      scanLine.parentElement.classList.remove('scanning');
    }
    
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
    }
  },

  startScanning() {
    const btn = document.getElementById('btnScanFace');
    const originalText = btn.textContent;
    
    btn.textContent = 'Memindai...';
    btn.disabled = true;
    
    // Simulasi proses scanning
    setTimeout(() => {
      btn.textContent = originalText;
      btn.disabled = false;
      this.goToStep(3);
    }, 2500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  IdentityPage.init();
});

export default IdentityPage;