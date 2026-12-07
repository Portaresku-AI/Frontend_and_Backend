import { read } from "./shop";
export const blank = {
  name: "",
  email: "",
  phone: "",
  product: "",
  quantity: "1",
  date: "",
  time: "",
  comment: "",
  agree: false,
};
export function draft(search) {
  const saved = read("draft"),
    form = { ...blank };
  for (const k of Object.keys(form))
    if (k !== "agree" && typeof saved[k] === "string") form[k] = saved[k];
  const requested = new URLSearchParams(search).get("product");
  if (requested) form.product = requested;
  return form;
}
export function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function validate(f, rows, visit, expedition) {
  const errors = {};
  if (f.name.trim().length < 2 || f.name.trim().length > 60)
    errors.name = "Введите имя длиной от 2 до 60 символов.";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(f.email.trim()))
    errors.email = "Пример адреса — name@example.ru.";
  if (!/^(?:\+7|7|8)\s*(?:\(\d{3}\)|\d{3})(?:[ -]?\d){7}$/.test(f.phone.trim()))
    errors.phone = "Пример номера — +7 (999) 123-45-67.";
  if (!rows.length)
    errors.product = "Выберите доступное предложение или непустую корзину.";
  if (f.product !== "cart" && !/^(?:[1-9]|10)$/.test(f.quantity))
    errors.quantity = "Допустимо от 1 до 10 целых единиц.";
  if (
    visit &&
    (!/^\d{4}-\d\d-\d\d$/.test(f.date) ||
      f.date < today() ||
      !Number.isFinite(Date.parse(f.date)) ||
      new Date(f.date).toISOString().slice(0, 10) !== f.date)
  )
    errors.date = "Выберите сегодня или более позднюю дату.";
  if (expedition && !["10:00", "13:00", "16:00"].includes(f.time))
    errors.time = "Выберите начало программы.";
  if (f.comment.length > 500)
    errors.comment = "Сократите комментарий до 500 символов.";
  if (!f.agree) errors.agree = "Подтвердите согласие.";
  return errors;
}
