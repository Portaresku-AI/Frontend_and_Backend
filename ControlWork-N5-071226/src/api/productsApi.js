export async function getProducts(signal) {
  const response = await fetch("/products.json", { signal, cache: "no-cache" });
  if (!response.ok) throw Error("HTTP " + response.status);
  const list = await response.json();
  const ids = new Set();
  if (!Array.isArray(list)) throw Error("Ожидался список");
  for (const p of list) {
    if (
      !p ||
      !Number.isInteger(p.id) ||
      p.id < 1 ||
      ids.has(p.id) ||
      !Number.isFinite(p.price) ||
      p.price < 0 ||
      typeof p.isAvailable !== "boolean" ||
      ![
        "title",
        "category",
        "categoryName",
        "image",
        "description",
        "short",
        "unit",
        "note",
      ].every((k) => typeof p[k] === "string") ||
      !Array.isArray(p.specs) ||
      !p.specs.every(
        (pair) =>
          Array.isArray(pair) &&
          pair.length === 2 &&
          pair.every((x) => typeof x === "string"),
      ) ||
      !Array.isArray(p.included) ||
      !p.included.every((x) => typeof x === "string")
    )
      throw Error("Неверная структура товара");
    ids.add(p.id);
  }
  return list;
}
// Если каталог уже загружен, используем тот же снимок без второго запроса.
export function getProductById(productId, products) {
  const find = (list) => list.find((p) => String(p.id) === String(productId));
  return products ? find(products) : getProducts().then(find);
}
