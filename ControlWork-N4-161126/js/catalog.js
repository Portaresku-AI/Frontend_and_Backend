"use strict";

Shop.productImage = (product) => {
  const picture = Shop.element("picture");
  const stem = product.image.replace(".png", "");
  const source = Shop.element("source");
  source.type = "image/webp";
  source.srcset = `images/${stem}-480.webp 480w, images/${stem}-960.webp 960w`;
  source.sizes = "(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw";
  const image = Shop.element("img");
  image.src = `images/${product.image}`;
  image.alt = product.title;
  image.width = 1536;
  image.height = 1024;
  image.loading = "lazy";
  picture.append(source, image);
  return picture;
};

Shop.addButton = (product) => {
  const button = Shop.element(
    "button",
    product.isAvailable ? "В корзину" : "Недоступно",
    "button",
  );
  button.type = "button";
  button.dataset.add = product.id;
  button.disabled = !product.isAvailable;
  button.setAttribute("aria-label", `${button.textContent}: ${product.title}`);
  return button;
};

Shop.productCard = (product, heading = "h3") => {
  const card = Shop.element("article", undefined, "park-card");
  card.dataset.productId = product.id;
  const body = Shop.element("div", undefined, "card-body");
  const link = Shop.element("a", "Подробнее ↗", "button secondary");
  link.href = `product.html?id=${encodeURIComponent(product.id)}`;
  link.setAttribute("aria-label", `Подробнее: ${product.title}`);
  const actions = Shop.element("div", undefined, "card-actions");
  actions.append(link, Shop.addButton(product));
  body.append(
    Shop.element("p", product.categoryName, "eyebrow"),
    Shop.element(heading, product.title),
    Shop.element("p", product.short, "muted"),
    Shop.element(
      "p",
      product.isAvailable ? "В наличии" : "Временно недоступно",
      `availability${product.isAvailable ? "" : " unavailable"}`,
    ),
    Shop.element(
      "p",
      `${Shop.money(product.price)} · ${product.unit}`,
      "price",
    ),
    actions,
  );
  card.append(Shop.productImage(product), body);
  return card;
};

Shop.initCatalog = () => {
  const form = document.querySelector("#catalog-filters");
  if (!form) return;
  const grid = document.querySelector("#catalog-grid");
  const applyFilters = () => {
    const query = form.elements.search.value.trim().toLocaleLowerCase("ru-RU");
    const category = form.elements.category.value;
    const available = document.querySelector("#available").checked;
    // filter() создаёт новый массив. Исходный порядок data.js сохраняется.
    const filtered = Shop.products.filter(
      (product) =>
        product.title.toLocaleLowerCase("ru-RU").includes(query) &&
        (category === "all" || product.category === category) &&
        (!available || product.isAvailable),
    );
    const sorted = [...filtered];
    const sort = form.elements.sort.value;
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "title")
      sorted.sort((a, b) => a.title.localeCompare(b.title, "ru"));
    grid.replaceChildren(
      ...sorted.map((product) => Shop.productCard(product, "h2")),
    );
    document.querySelector("#catalog-count").textContent =
      `Найдено: ${sorted.length} из ${Shop.products.length}`;
    document.querySelector("#catalog-empty").hidden = sorted.length !== 0;
  };
  form.addEventListener("input", applyFilters);
  form.addEventListener("change", applyFilters);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("reset", () => queueMicrotask(applyFilters));
  document.querySelector("#reset-search").addEventListener("click", () => {
    form.reset();
    form.elements.search.focus();
  });
  applyFilters();
};

Shop.initProduct = () => {
  const container = document.querySelector("#product-detail");
  if (!container) return;
  // Поддерживаются и новые query-ссылки, и якоря из КР №3.
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || location.hash.slice(1) || "safari";
  const product = Shop.findProduct(id);
  const title = document.querySelector("#product-title");
  if (!product) {
    title.textContent = "Предложение не найдено";
    container.append(
      Shop.element(
        "p",
        "Вернитесь в каталог и выберите существующее предложение.",
      ),
    );
    return;
  }
  title.textContent = product.title;
  document.title = `${product.title} — Jurassic Park`;
  const split = Shop.element("div", undefined, "split");
  const info = Shop.element("div");
  const actions = Shop.element(
    "div",
    undefined,
    "actions product-detail-actions",
  );
  const order = Shop.element("a", "Сразу к заявке ↗", "button secondary");
  order.href = `order.html?product=${encodeURIComponent(product.id)}`;
  actions.append(Shop.addButton(product));
  if (product.isAvailable) actions.append(order);
  info.append(
    Shop.element("p", product.categoryName, "eyebrow"),
    Shop.element("p", product.description),
    Shop.element(
      "p",
      `${Shop.money(product.price)} · ${product.unit}`,
      "price",
    ),
    Shop.element(
      "p",
      product.isAvailable ? "В наличии" : "Временно недоступно",
      "stock-badge",
    ),
    actions,
    Shop.element("p", product.note, "muted"),
  );
  split.append(Shop.productImage(product), info);
  const wrapper = Shop.element("div", undefined, "table-wrapper");
  const table = Shop.element("table");
  table.append(Shop.element("caption", `Характеристики: ${product.title}`));
  const head = Shop.element("thead");
  const headRow = Shop.element("tr");
  for (const label of ["Параметр", "Значение"]) {
    const th = Shop.element("th", label);
    th.scope = "col";
    headRow.append(th);
  }
  head.append(headRow);
  const tbody = Shop.element("tbody");
  const dl = Shop.element("dl", undefined, "spec-cards");
  dl.setAttribute("aria-label", "Характеристики предложения");
  for (const [key, value] of product.specs) {
    const row = Shop.element("tr");
    const th = Shop.element("th", key);
    th.scope = "row";
    row.append(th, Shop.element("td", value));
    tbody.append(row);
    const pair = Shop.element("div");
    pair.append(Shop.element("dt", key), Shop.element("dd", value));
    dl.append(pair);
  }
  table.append(head, tbody);
  wrapper.append(table);
  const specifications = Shop.element("section", undefined, "product");
  specifications.append(Shop.element("h2", "Характеристики"), wrapper, dl);
  const list = Shop.element("ul");
  product.included.forEach((item) => list.append(Shop.element("li", item)));
  container.append(
    split,
    specifications,
    Shop.element("h2", "Что включено"),
    list,
  );
};
