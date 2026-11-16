"use strict";

// defer сохраняет порядок файлов и запускает код после разбора HTML.
Shop.initModals();
Shop.initCatalog();
Shop.initProduct();
Shop.initCart();
Shop.initValidation();
Shop.updateCartCounters();
document.addEventListener("cartchange", Shop.updateCartCounters);

const popular = document.querySelector("#popular-grid");
if (popular)
  popular.replaceChildren(
    ...Shop.products.slice(0, 3).map((product) => Shop.productCard(product)),
  );

// Делегирование: один обработчик работает и для заново созданных карточек.
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = Shop.findProduct(button.dataset.add);
  if (!product) return;
  const added = Shop.cart.add(product.id);
  Shop.notify(
    added
      ? `${product.title}: добавлено в корзину.${Shop.cart.persistent ? "" : " Хранилище недоступно: корзина сохранится только до перезагрузки."}`
      : "Добавление недоступно: максимум 10 единиц одного предложения.",
  );
});

if (!Shop.cart.persistent)
  Shop.notify(
    "Сохранённая корзина недоступна или повреждена. Можно собрать новую в этой вкладке.",
  );
