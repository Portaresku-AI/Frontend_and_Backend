"use strict";

Shop.localToday = () => {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

Shop.initValidation = () => {
  const order = document.querySelector("#order-form");
  const feedback = document.querySelector("#feedback-form");
  const form = order || feedback;
  if (!form) return;
  // Свои сообщения в DOM вместо браузерных всплывающих подсказок.
  form.noValidate = true;
  const status = document.querySelector(
    order ? "#form-status" : "#feedback-status",
  );
  let attempted = false;
  const controls = [...form.querySelectorAll("input,select,textarea")];
  controls.forEach((control) => {
    const errorId = `${control.id}-error`;
    if (document.getElementById(errorId)) {
      const hint = control.getAttribute("aria-describedby") || "";
      control.setAttribute("aria-describedby", `${hint} ${errorId}`.trim());
    }
  });
  const setError = (control, message) => {
    const error = document.getElementById(`${control.id}-error`);
    if (error) error.textContent = message;
    control.setAttribute("aria-invalid", message ? "true" : "false");
    return message === "";
  };
  const selection = () => {
    if (!order) return [];
    const value = form.elements.product.value;
    if (value === "cart") return Shop.cart.items;
    const product = Shop.findProduct(value);
    return product?.isAvailable
      ? [{ id: value, quantity: Number(form.elements.quantity.value) }]
      : [];
  };
  const updateOrder = () => {
    if (!order) return;
    const items = selection();
    const isCart = form.elements.product.value === "cart";
    const quantity = form.elements.quantity;
    quantity.disabled = isCart;
    quantity.closest(".field").hidden = isCart;
    const visit = items.some(
      (item) => Shop.findProduct(item.id).category !== "souvenirs",
    );
    const date = form.elements.visitDate;
    date.disabled = !visit;
    date.required = visit;
    date.closest(".field").hidden = !visit;
    date.min = Shop.localToday();
    const time = form.elements.visitTime;
    const expedition = items.some(
      (item) => Shop.findProduct(item.id).category === "expeditions",
    );
    time.disabled = !expedition;
    time.required = expedition;
    time.closest(".field").hidden = !expedition;
    const summary = document.querySelector("#order-summary");
    summary.classList.add("total-lines");
    if (!items.length) {
      summary.textContent = isCart
        ? "Корзина пуста. Добавьте предложения в каталоге."
        : "Выберите предложение и количество.";
      return;
    }
    if (
      items.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 10,
      )
    ) {
      summary.textContent = "Укажите целое количество от 1 до 10.";
      return;
    }
    const total = isCart
      ? Shop.cart.totals().total
      : items.reduce(
          (sum, item) => sum + Shop.findProduct(item.id).price * item.quantity,
          0,
        );
    summary.textContent =
      items
        .map((item) => `${Shop.findProduct(item.id).title} × ${item.quantity}`)
        .join("\n") +
      `\nИтого: ${Shop.money(total)}${isCart && Shop.cart.promo ? " (со скидкой PARK10)" : ""}`;
  };
  if (order) {
    const requested = new URLSearchParams(location.search).get("product");
    if (requested === "cart" || Shop.findProduct(requested)?.isAvailable)
      form.elements.product.value = requested;
    else if (requested)
      status.textContent = "Предложение недоступно. Выберите другое в списке.";
    updateOrder();
    document.addEventListener("cartchange", updateOrder);
  }
  const validate = () => {
    updateOrder();
    let valid = true;
    controls.forEach((control) => {
      let message = "";
      const value = control.value.trim();
      if (control.disabled) {
        setError(control, "");
        return;
      }
      if (
        control.required &&
        (control.type === "checkbox" ? !control.checked : !value)
      ) {
        message =
          control.type === "checkbox"
            ? "Подтвердите согласие на учебную обработку."
            : "Заполните это поле.";
      } else if (
        control.name === "name" &&
        (value.length < 2 || value.length > 60)
      ) {
        message = "Имя должно содержать от 2 до 60 символов.";
      } else if (
        control.type === "email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        message = "Введите e-mail вида name@example.com.";
      } else if (
        control.name === "phone" &&
        (!/^[+\d ()-]+$/.test(value) ||
          !/^[78]\d{10}$/.test(value.replace(/\D/g, "")))
      ) {
        message =
          "Введите +7 или 8 и ещё 10 цифр. Допустимы пробелы, скобки и дефисы.";
      } else if (
        control.name === "quantity" &&
        (!Number.isInteger(Number(value)) ||
          Number(value) < 1 ||
          Number(value) > 10)
      ) {
        message = "Количество — целое число от 1 до 10.";
      } else if (control.name === "product" && selection().length === 0) {
        message =
          value === "cart"
            ? "Корзина пуста. Добавьте хотя бы одно предложение."
            : "Выберите доступное предложение.";
      } else if (
        control.name === "visitDate" &&
        (value < Shop.localToday() || !control.validity.valid)
      ) {
        message = "Выберите дату не раньше сегодняшнего дня.";
      } else if (
        control.name === "message" &&
        (value.length < 10 || value.length > 500)
      ) {
        message = "Сообщение должно содержать от 10 до 500 символов.";
      } else if (control.name === "comment" && value.length > 500) {
        message = "Комментарий не должен превышать 500 символов.";
      }
      if (!setError(control, message)) valid = false;
    });
    return valid;
  };
  const onEdit = () => {
    updateOrder();
    if (attempted) validate();
  };
  form.addEventListener("input", onEdit);
  form.addEventListener("change", onEdit);
  form.addEventListener("reset", () => {
    attempted = false;
    controls.forEach((control) => setError(control, ""));
    status.textContent = "";
    queueMicrotask(updateOrder);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    attempted = true;
    if (!validate()) {
      status.textContent = "Проверьте поля с ошибками. Заявка не подготовлена.";
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const name = form.elements.name.value.trim();
    const summary = order
      ? document.querySelector("#order-summary").textContent
      : "";
    const date =
      order && !form.elements.visitDate.disabled
        ? ` Дата: ${form.elements.visitDate.value}.`
        : "";
    const time =
      order && !form.elements.visitTime.disabled
        ? ` Время: ${form.elements.visitTime.value}.`
        : "";
    const message = `${name}, ${order ? "заявка подготовлена" : "сообщение подготовлено"}. ${summary}${date}${time} Это демонстрация: ничего не отправлено. Контактные данные не сохраняются.`;
    form.reset();
    status.textContent = order
      ? "Заявка подготовлена. Поля очищены, корзина сохранена."
      : "Сообщение подготовлено. Поля очищены.";
    Shop.showResult(message);
  });
};
