/* ==========================================================
SkillSwap V2
Component : Modal
Version   : 1.0
========================================================== */
export default class Modal {
  static initialize() {
    document.querySelectorAll(".modal").forEach(modal => {
      const closeBtn = modal.querySelector(".modal-close");

      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          Modal.close(modal);
        });
      }

      modal.addEventListener("click", (event) => {
        if (event.target === modal) {
          Modal.close(modal);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        document.querySelectorAll(".modal.show").forEach(modal => {
          Modal.close(modal);
        });
      }
    });
  }

  static open(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("show");
    }
  }

  static close(modal) {
    if (typeof modal === "string") {
      modal = document.getElementById(modal);
    }
    if (modal) {
      modal.classList.remove("show");
    }
  }
}