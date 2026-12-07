export const money = (n) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(n);
export function selectProducts(
  products,
  { q = "", category = "", available = "", sort = "" },
) {
  const result = products.filter(
    (p) =>
      p.title.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!category || category === p.category) &&
      (!available || p.isAvailable),
  );
  if (sort === "asc") result.sort((a, b) => a.price - b.price);
  if (sort === "desc") result.sort((a, b) => b.price - a.price);
  if (sort === "title")
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return result;
}
export function totals(rows, promo) {
  const sum = rows.reduce((s, p) => s + p.price * p.qty, 0);
  const discount = promo === "PARK10" ? Math.round(sum / 10) : 0;
  return { sum, discount, total: sum - discount };
}
export function read(key) {
  try {
    return JSON.parse(localStorage.getItem("jp5." + key)) ?? {};
  } catch {
    return {};
  }
}
export function write(key, value) {
  try {
    if (value === null) localStorage.removeItem("jp5." + key);
    else localStorage.setItem("jp5." + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
