"use strict";

// В хранилище только id, количество и промокод. Цены берём из data.js.
Shop.cart = (() => {
  const key = "jurassic-kr4-cart-v1";
  let items = [];
  let promo = "";
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    const normalized = new Map();
    if (Array.isArray(saved?.items)) {
      for (const entry of saved.items) {
        const product = Shop.findProduct(entry?.id);
        if (
          product?.isAvailable &&
          Number.isInteger(entry.quantity) &&
          entry.quantity > 0
        ) {
          normalized.set(
            product.id,
            Math.min(10, (normalized.get(product.id) || 0) + entry.quantity),
          );
        }
      }
    }
    items = [...normalized].map(([id, quantity]) => ({ id, quantity }));
    promo = saved?.promo === "PARK10" ? "PARK10" : "";
  } catch {
    // Повреждённое или заблокированное хранилище не мешает покупательскому сценарию.
    storageAvailable = false;
  }
  const totals = () => {
    const subtotal = items.reduce(
      (sum, item) => sum + Shop.findProduct(item.id).price * item.quantity,
      0,
    );
    const discount = promo === "PARK10" ? Math.round(subtotal * 0.1) : 0;
    return { subtotal, discount, total: subtotal - discount };
  };
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify({ items, promo }));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    document.dispatchEvent(new Event("cartchange"));
  };
  return {
    get items() {
      return items.map((item) => ({ ...item }));
    },
    get promo() {
      return promo;
    },
    get persistent() {
      return storageAvailable;
    },
    totals,
    add(id) {
      if (!Shop.findProduct(id)?.isAvailable) return false;
      const existing = items.find((item) => item.id === id);
      if (existing?.quantity === 10) return false;
      if (existing) existing.quantity++;
      else items.push({ id, quantity: 1 });
      save();
      return true;
    },
    setQuantity(id, quantity) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
        return false;
      const item = items.find((entry) => entry.id === id);
      if (!item) return false;
      item.quantity = quantity;
      save();
      return true;
    },
    remove(id) {
      items = items.filter((item) => item.id !== id);
      save();
    },
    clear() {
      items = [];
      promo = "";
      save();
    },
    applyPromo(value) {
      const normalized = value.trim().toUpperCase();
      promo = normalized === "PARK10" ? normalized : "";
      save();
      return promo !== "";
    },
  };
})();

Shop.updateCartCounters = () => {
  const count = Shop.cart.items.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = count;
  });
};

Shop.initCart = () => {
  const container = document.querySelector("#cart-items");
  if (!container) return;
  const render = () => {
    const rows = Shop.cart.items.map((item) => {
      const product = Shop.findProduct(item.id);
      const row = Shop.element("article", undefined, "cart-row");
      const info = Shop.element("div");
      const title = Shop.element("h2");
      const link = Shop.element("a", product.title);
      link.href = `product.html?id=${product.id}`;
      title.append(link);
      info.append(
        title,
        Shop.element(
          "p",
          `${Shop.money(product.price)} × ${item.quantity} = ${Shop.money(product.price * item.quantity)}`,
        ),
      );
      const controls = Shop.element("div", undefined, "cart-controls");
      const field = Shop.element("div");
      const label = Shop.element("label", "Количество");
      label.htmlFor = `quantity-${item.id}`;
      const quantity = Shop.element("input");
      quantity.id = label.htmlFor;
      quantity.type = "number";
      quantity.min = "1";
      quantity.max = "10";
      quantity.step = "1";
      quantity.value = item.quantity;
      quantity.dataset.quantity = item.id;
      quantity.setAttribute("aria-label", `Количество: ${product.title}`);
      field.append(label, quantity);
      const remove = Shop.element("button", "Удалить", "button secondary");
      remove.type = "button";
      remove.dataset.remove = item.id;
      remove.setAttribute("aria-label", `Удалить: ${product.title}`);
      controls.append(field, remove);
      row.append(Shop.productImage(product), info, controls);
      return row;
    });
    container.replaceChildren(...rows);
    const empty = rows.length === 0;
    document.querySelector("#cart-empty").hidden = !empty;
    document.querySelector("#cart-summary").hidden = empty;
    const { subtotal, discount, total } = Shop.cart.totals();
    document.querySelector("#cart-total").textContent =
      `Стоимость: ${Shop.money(subtotal)}. Скидка: ${Shop.money(discount)}. Итого: ${Shop.money(total)}.`;
    if (empty) document.querySelector("#promo-status").textContent = "";
  };
  container.addEventListener("change", (event) => {
    const input = event.target.closest("[data-quantity]");
    if (!input) return;
    const id = input.dataset.quantity;
    if (!Shop.cart.setQuantity(id, Number(input.value))) {
      Shop.notify("Количество должно быть целым числом от 1 до 10.");
      render();
    } else Shop.notify("Количество обновлено.");
    document.querySelector(`#quantity-${id}`)?.focus();
  });
  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const buttons = [...container.querySelectorAll("[data-remove]")];
    const index = buttons.indexOf(button);
    Shop.cart.remove(button.dataset.remove);
    Shop.notify("Предложение удалено из корзины.");
    const remaining = container.querySelectorAll("[data-remove]");
    (
      remaining[Math.min(index, remaining.length - 1)] ||
      document.querySelector("#cart-empty a")
    ).focus();
  });
  document.querySelector("#clear-cart").addEventListener("click", () => {
    Shop.cart.clear();
    Shop.notify("Корзина очищена.");
    document.querySelector("#cart-empty a").focus();
  });
  const promoForm = document.querySelector("#promo-form");
  promoForm.elements.promo.value = Shop.cart.promo;
  promoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = Shop.cart.applyPromo(promoForm.elements.promo.value);
    document.querySelector("#promo-status").textContent = valid
      ? "Промокод применён: скидка 10%."
      : "Промокод не найден. Скидка снята; попробуйте PARK10.";
  });
  document.addEventListener("cartchange", render);
  render();
};
