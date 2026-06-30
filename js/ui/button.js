/* ==========================================================
   SkillSwap V2
   Component : Button
   Version   : 1.0
========================================================== */

export default class Button {

    static initialize() {

        const buttons = document.querySelectorAll(".btn");

        buttons.forEach(button => {

            button.addEventListener("click", function (event) {

                Button.createRipple(event, this);

            });

        });

    }

    static createRipple(event, button) {

        const ripple = document.createElement("span");

        ripple.classList.add("ripple");

        const rect = button.getBoundingClientRect();

        const size = Math.max(rect.width, rect.height);

        ripple.style.width = ripple.style.height = `${size}px`;

        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;

        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        ripple.addEventListener("animationend", () => {

            ripple.remove();

        });

    }

    static setLoading(button) {

        button.disabled = true;

        button.classList.add("btn-loading");

    }

    static stopLoading(button) {

        button.disabled = false;

        button.classList.remove("btn-loading");

    }

}