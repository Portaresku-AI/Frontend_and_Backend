"use strict";

Shop.initModals = () => {
  document.querySelectorAll("[data-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById(button.dataset.dialog)?.showModal();
    });
  });
};

Shop.showResult = (message) => {
  const dialog = document.querySelector("#result-dialog");
  document.querySelector("#result-text").textContent = message;
  // Нативный dialog удерживает Tab внутри окна, закрывается по Esc
  // и возвращает фокус кнопке, которая открыла окно.
  dialog.showModal();
};

// Явное замыкание Tab, в том числе когда в диалоге всего одна кнопка.
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const controls = [
      ...dialog.querySelectorAll(
        "button, a[href], input, select, textarea, [tabindex]",
      ),
    ].filter(
      (element) =>
        !element.disabled &&
        element.tabIndex >= 0 &&
        element.getClientRects().length,
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
});
