/* ==========================================================
   SkillSwap V2
   Core: App
   Version: 1.1 (With Theme Service)
========================================================== */

import Button from "../ui/button.js";
import Input from "../ui/input.js";
import Card from "../ui/card.js";
import Badge from "../ui/badge.js";
import Progress from "../ui/progress.js";
import Toast from "../ui/toast.js";
import Modal from "../ui/modal.js";
import Sidebar from "../ui/sidebar.js";
import Navbar from "../ui/navbar.js";
import Assistant from "../ui/assistant.js";
import ThemeService from "../services/theme.service.js";

// App Class
class App {
  static initialize() {
    console.log("🚀 SkillSwap V2 Initialized");

    // Initialize theme FIRST (sebelum components lain)
    try {
      ThemeService.init();
      console.log("✅ Theme Service initialized");
    } catch (error) {
      console.warn("⚠️ Theme Service error:", error);
    }

    // Initialize UI components
    try {
      Button.initialize();
      Input.initialize();
      Card.initialize();
      Badge.initialize();
      Progress.initialize();
      Modal.initialize();
      Sidebar.initialize();
      Navbar.initialize();
      Assistant.initialize();
      console.log("✅ UI Components initialized");
    } catch (error) {
      console.error("❌ UI Components error:", error);
    }
  }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  App.initialize();
});

export default App;