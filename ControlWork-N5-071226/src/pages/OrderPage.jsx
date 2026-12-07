import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { blank, draft, today, validate } from "../utils/formValidation";
import { money, write } from "../utils/shop";
const emptyFeedback = { name: "", email: "", message: "" };
export default function OrderPage({ shop: s, search, feedback = false }) {
  const [f, update] = useState(() =>
      feedback ? emptyFeedback : draft(search),
    ),
    [attempt, check] = useState(false),
    [result, show] = useState(""),
    [busy, wait] = useState(false),
    [storage, status] = useState(true);
  const dialog = useRef(null),
    timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (result) dialog.current.showModal();
  }, [result]);
  function set(next) {
    update(next);
    if (feedback) return;
    const copy = { ...next };
    delete copy.agree;
    status(
      write(
        "draft",
        Object.keys(copy).some((k) => copy[k] !== blank[k]) ? copy : null,
      ),
    );
  }
  const cart = f.product === "cart",
    p = s?.products.find((x) => String(x.id) === f.product && x.isAvailable);
  const rows = cart ? s.rows : p ? [{ ...p, qty: Number(f.quantity) }] : [];
  const visit = rows.some((x) => x.category !== "souvenirs"),
    expedition = rows.some((x) => x.category === "expeditions");
  const errors = validate({ ...blank, ...f }, rows, visit, expedition);
  if (feedback) {
    for (const k in errors)
      if (!["name", "email"].includes(k)) delete errors[k];
    if (f.message.trim().length < 10 || f.message.trim().length > 500)
      errors.message = "Сообщение должно содержать от 10 до 500 символов.";
  }
  const summary = feedback
    ? ""
    : errors.product
      ? cart
        ? "Корзина пуста. Добавьте предложения в каталоге."
        : "Выберите предложение и количество."
      : errors.quantity ||
        rows.map((x) => x.title + " × " + x.qty).join("\n") +
          "\nИтого: " +
          money(cart ? s.total : p.price * Number(f.quantity)) +
          (cart && s.promo ? " (со скидкой PARK10)" : "");
  function reset() {
    set(feedback ? emptyFeedback : blank);
    check(false);
    show("");
  }
  function field(
    k,
    label,
    type = "text",
    options = null,
    extra = {},
    hint = "",
  ) {
    const error = attempt && errors[k],
      id = feedback
        ? "feedback-" + k
        : { date: "visitDate", time: "visitTime", agree: "consent" }[k] || k;
    const props = {
      id,
      name: k,
      disabled: busy,
      required: k !== "comment",
      "aria-invalid": !!error,
      "aria-describedby": (hint ? id + "-hint " : "") + id + "-error",
      onChange: (e) => {
        show("");
        set({
          ...f,
          [k]: type === "checkbox" ? e.target.checked : e.target.value,
        });
      },
      ...extra,
    };
    return (
      <div
        className={
          ["message", "comment", "agree"].includes(k) ? "field wide" : "field"
        }
      >
        {type === "checkbox" ? (
          <label className="check">
            <input {...props} type="checkbox" checked={f[k]} />
            {label}
          </label>
        ) : (
          <>
            <label htmlFor={id}>{label}</label>
            {options ? (
              <select {...props} value={f[k]}>
                {options}
              </select>
            ) : type === "textarea" ? (
              <textarea {...props} rows={4} maxLength={500} value={f[k]} />
            ) : (
              <input {...props} type={type} value={f[k]} />
            )}
          </>
        )}
        {hint && <small id={id + "-hint"}>{hint}</small>}
        <small className="error" id={id + "-error"}>
          {error || ""}
        </small>
      </div>
    );
  }
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    check(true);
    const first = Array.from(e.currentTarget.elements).find(
      (el) => errors[el.name],
    );
    if (first) {
      first.focus();
      return;
    }
    wait(true);
    timer.current = setTimeout(
      () => {
        reset();
        show(
          f.name.trim() +
            ", " +
            (feedback
              ? "сообщение подготовлено."
              : "заявка подготовлена. " +
                summary +
                (visit ? " · " + f.date : "") +
                (expedition ? " " + f.time : "")) +
            " Это демонстрация. Ничего не отправлено.",
        );
        wait(false);
      },
      feedback ? 0 : 450,
    );
  }
  const form = (
    <>
      <form
        className="panel form-grid"
        id={feedback ? "feedback-form" : "order-form"}
        onSubmit={submit}
        onReset={(e) => {
          e.preventDefault();
          reset();
        }}
        noValidate
      >
        {!feedback && (
          <>
            <p className="wide">Поля со звёздочкой * обязательны.</p>
            {field(
              "product",
              "Предложение *",
              "select",
              <>
                <option value="">Выберите предложение</option>
                <option value="cart">Все товары из корзины</option>
                {s.products
                  .filter((x) => x.isAvailable)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.title}
                    </option>
                  ))}
              </>,
            )}
            {!cart &&
              field("quantity", "Количество *", "number", null, {
                min: 1,
                max: 10,
                step: 1,
              })}
          </>
        )}
        {field("name", "Имя *", "text", null, {
          autoComplete: "given-name",
          maxLength: 60,
        })}
        {field("email", "E-mail *", "email", null, {
          autoComplete: "email",
          maxLength: 120,
        })}
        {feedback ? (
          field("message", "Сообщение *", "textarea")
        ) : (
          <>
            {field(
              "phone",
              "Телефон *",
              "tel",
              null,
              { autoComplete: "tel", placeholder: "+7 999 123-45-67" },
              "Российский номер: +7 или 8 и ещё 10 цифр.",
            )}
            {visit &&
              field(
                "date",
                "Дата посещения *",
                "date",
                null,
                { min: today() },
                "Для билетов и экспедиций. Для сувениров не требуется.",
              )}
            {expedition &&
              field(
                "time",
                "Начало программы *",
                "select",
                <>
                  <option value="">Выберите время</option>
                  {["10:00", "13:00", "16:00"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </>,
                {},
                "Для экспедиций. Билетам и сувенирам время не нужно.",
              )}
            {field("comment", "Комментарий", "textarea")}
            {field(
              "agree",
              "Согласен на учебную обработку введённых данных *",
              "checkbox",
            )}
          </>
        )}
        <div className="actions wide">
          <button className="button" type="submit" disabled={busy}>
            {busy
              ? "Подготовка…"
              : feedback
                ? "Подготовить сообщение"
                : "Подготовить заявку ↗"}
          </button>
          <button className="button secondary" type="reset" disabled={busy}>
            Очистить
          </button>
        </div>
        <p className="wide" role="status">
          {result
            ? "Готово. Поля очищены."
            : attempt && Object.keys(errors).length
              ? "Проверьте поля с ошибками."
              : errors.product && f.product
                ? "Выберите доступное предложение."
                : ""}
        </p>
        {!storage && (
          <p role="alert">Не удалось обновить черновик в браузере.</p>
        )}
      </form>
      <dialog ref={dialog} aria-labelledby="result-title">
        <h2 id="result-title">Всё готово к приключению</h2>
        <p className="total-lines">{result}</p>
        <form method="dialog">
          <button className="button">Вернуться к форме</button>
        </form>
      </dialog>
    </>
  );
  return feedback ? (
    form
  ) : (
    <section className="section container">
      <p className="eyebrow">СЛЕДУЮЩАЯ ОСТАНОВКА — ОСТРОВ</p>
      <h1>Ваше приключение начинается здесь.</h1>
      <p className="muted">
        Учебная форма. Используйте вымышленные данные. Черновик без согласия
        хранится в браузере до очистки или подготовки заявки.
      </p>
      <div className="order-layout">
        {form}
        <aside className="panel order-summary">
          <p className="eyebrow">ВАШ ВЫБОР</p>
          <h2>Всё начинается с любопытства</h2>
          <p className="total-lines" id="order-summary" aria-live="polite">
            {summary}
          </p>
          <Link to="/catalog">Вернуться в каталог ↗</Link>
        </aside>
      </div>
    </section>
  );
}
