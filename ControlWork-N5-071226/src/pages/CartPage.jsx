import { useState } from "react";
import { Link } from "react-router-dom";
import { money } from "../utils/shop";
import { Photo } from "../components/ProductCard";
export default function CartPage({ shop: s }) {
  const [code, set] = useState(s.promo),
    [message, tell] = useState("");
  function remove(id, index) {
    if (id) s.quantity(id, 0);
    else {
      s.clear();
      set("");
    }
    tell("");
    s.notify(id ? "Предложение удалено из корзины." : "Корзина очищена.");
    requestAnimationFrame(() => {
      const buttons = document.querySelectorAll("[data-remove]");
      (
        buttons[Math.min(index, buttons.length - 1)] ||
        document.querySelector("#cart-empty a")
      )?.focus();
    });
  }
  return (
    <section className="section container">
      <p className="eyebrow">СОБЕРИТЕ СВОЁ ПРИКЛЮЧЕНИЕ</p>
      <h1>Ваша корзина</h1>
      {!s.rows.length ? (
        <section className="panel" id="cart-empty">
          <h2>Здесь пока тихо</h2>
          <p>Добавьте билеты, экспедиции или сувениры из каталога.</p>
          <Link className="button" to="/catalog">
            Выбрать приключение
          </Link>
        </section>
      ) : (
        <>
          <div id="cart-items">
            {s.rows.map((p, i) => (
              <article className="cart-row" key={p.id}>
                <Photo p={p} />
                <div>
                  <h2>
                    <Link to={"/catalog/" + p.id}>{p.title}</Link>
                  </h2>
                  <p>
                    {money(p.price)} × {p.qty} = {money(p.price * p.qty)}
                  </p>
                </div>
                <div className="cart-controls">
                  <div>
                    <label htmlFor={"quantity-" + p.id}>Количество</label>
                    <div className="step">
                      <button
                        className="button secondary"
                        disabled={p.qty === 1}
                        aria-label={"Уменьшить " + p.title}
                        onClick={() => s.quantity(p.id, p.qty - 1)}
                      >
                        −
                      </button>
                      <input
                        id={"quantity-" + p.id}
                        type="number"
                        min="1"
                        max="10"
                        step="1"
                        aria-label={"Количество: " + p.title}
                        defaultValue={p.qty}
                        ref={(node) => {
                          if (node && document.activeElement !== node)
                            node.value = p.qty;
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.target.blur();
                        }}
                        onBlur={(e) => {
                          const n = Number(e.target.value);
                          if (Number.isInteger(n) && n >= 1 && n <= 10) {
                            s.quantity(p.id, n);
                            s.notify("Количество обновлено.");
                          } else {
                            e.target.value = p.qty;
                            s.notify(
                              "Количество должно быть целым числом от 1 до 10.",
                            );
                          }
                        }}
                      />
                      <button
                        className="button secondary"
                        disabled={p.qty === 10}
                        aria-label={"Увеличить " + p.title}
                        onClick={() => s.quantity(p.id, p.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    className="button secondary"
                    data-remove={p.id}
                    aria-label={"Удалить: " + p.title}
                    onClick={() => remove(p.id, i)}
                  >
                    Удалить
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="panel cart-summary">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ok = code.trim().toUpperCase() === "PARK10";
                s.apply(ok ? "PARK10" : "");
                tell(
                  ok
                    ? "Промокод применён: скидка 10%."
                    : "Промокод не найден. Скидка снята; попробуйте PARK10.",
                );
              }}
            >
              <label htmlFor="promo">Промокод</label>
              <div className="actions">
                <input
                  id="promo"
                  maxLength={30}
                  placeholder="PARK10"
                  value={code}
                  onChange={(e) => set(e.target.value)}
                />
                <button className="button secondary">Применить</button>
              </div>
              <small>Учебный код PARK10 даёт скидку 10% на всю корзину.</small>
              <p role="status">{message}</p>
            </form>
            <p className="price" aria-live="polite">
              Стоимость: {money(s.sum)}. Скидка: {money(s.discount)}. Итого:{" "}
              {money(s.total)}.
            </p>
            <div className="actions">
              <Link className="button" to="/order?product=cart">
                Оформить заявку ↗
              </Link>
              <button
                className="button secondary"
                onClick={() => remove(null, 0)}
              >
                Очистить корзину
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
