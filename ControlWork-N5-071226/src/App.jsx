import { useState, useEffect } from "react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { getProducts } from "./api/productsApi";
import { read, write, totals } from "./utils/shop";
import CatalogPage from "./pages/CatalogPage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import OrderPage from "./pages/OrderPage";
import { ProductList } from "./components/ProductCard";
import { Header, Footer, HomePage, Contacts, Welcome } from "./components/Park";
function NotFoundPage() {
  return (
    <>
      <h1>404 · Страница не найдена</h1>
      <Link to="/catalog">Вернуться в каталог</Link>
    </>
  );
}
function Store({ products }) {
  const { pathname, search, hash, key } = useLocation();
  const [state, update] = useState(() => read("shop"));
  const [warning, warn] = useState("");
  function set(next) {
    update(next);
    warn(
      write("shop", next) ? "" : "Не удалось сохранить изменения в браузере.",
    );
  }
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    document.title =
      (document.querySelector("h1")?.textContent || "Парк") +
      " — Jurassic Park";
  }, [pathname, hash]);
  const favorites = products
    .filter(
      (p) => Array.isArray(state.favorites) && state.favorites.includes(p.id),
    )
    .map((p) => p.id);
  const rows = products
    .filter(
      (p) =>
        p.isAvailable &&
        Number.isInteger(state.cart?.[p.id]) &&
        state.cart[p.id] > 0,
    )
    .map((p) => ({ ...p, qty: Math.min(10, state.cart[p.id]) }));
  const cart = Object.fromEntries(rows.map((p) => [p.id, p.qty]));
  const promo = state.promo === "PARK10" ? state.promo : "";
  const [notice, notify] = useState({});
  const shop = {
    notify: (text) => notify({ key, text }),
    products,
    rows,
    cart,
    promo,
    favorites,
    ...totals(rows, promo),
    warn,
    toggle: (id) =>
      set({
        ...state,
        favorites: favorites.includes(id)
          ? favorites.filter((x) => x !== id)
          : [...favorites, id],
      }),
    quantity: (id, n) => {
      if (Number.isInteger(n) && n >= 0 && n <= 10)
        set({ ...state, cart: { ...cart, [id]: n } });
    },
    clear: () => set({ ...state, cart: {}, promo: "" }),
    apply: (code) => set({ ...state, promo: code }),
  };
  return (
    <>
      <Header count={rows.reduce((s, p) => s + p.qty, 0)} />
      <main
        id="main"
        tabIndex={-1}
        onKeyDown={(event) => {
          // В обоих окнах только одна кнопка. Tab и Shift+Tab остаются на ней.
          const dialog = event.target.closest("dialog[open]");
          if (
            dialog &&
            event.key === "Tab" &&
            dialog.querySelectorAll("button").length === 1
          ) {
            event.preventDefault();
            dialog.querySelector("button").focus();
          }
        }}
      >
        <div id="shop-status" className="container status" role="status">
          {notice.key === key ? notice.text : null}
        </div>
        {warning && <p role="alert">{warning}</p>}
        <Routes>
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/welcome" element={<Welcome />} />
          {[
            "index",
            "catalog",
            "product",
            "cart",
            "order",
            "contacts",
            "welcome",
          ].map((name) => (
            <Route
              key={name}
              path={"/" + name + ".html"}
              element={
                <Navigate replace to={legacy(name, search, hash, products)} />
              }
            />
          ))}
          <Route path="/" element={<HomePage shop={shop} />} />
          <Route path="/catalog" element={<CatalogPage shop={shop} />} />
          <Route
            path="/catalog/:productId"
            element={<ProductPage shop={shop} />}
          />
          <Route
            path="/favorites"
            element={
              <section className="section container">
                <h1>Избранное</h1>
                <ProductList
                  items={products.filter((p) => favorites.includes(p.id))}
                  shop={shop}
                />
                <p>
                  <Link to="/catalog">В каталог</Link>
                </p>
              </section>
            }
          />
          <Route path="/cart" element={<CartPage shop={shop} />} />
          <Route
            path="/order"
            element={<OrderPage key={search} shop={shop} search={search} />}
          />
          <Route
            path="*"
            element={
              <section className="section container">
                <NotFoundPage />
              </section>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
export default function App() {
  const [attempt, retry] = useState(0),
    [data, setData] = useState(null),
    [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getProducts(controller.signal)
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);
  if (error)
    return (
      <main>
        <h1>Не удалось загрузить каталог</h1>
        <p>Проверьте соединение и повторите попытку.</p>
        <button
          className="button"
          onClick={() => {
            setError(false);
            retry(attempt + 1);
          }}
        >
          Повторить загрузку
        </button>
      </main>
    );
  if (!data)
    return (
      <main role="status">
        Загружаем предложения… <progress />
      </main>
    );
  return <Store products={data} />;
}

function legacy(name, search, hash, products) {
  const params = new URLSearchParams(search);
  const id = (value) => products.find((p) => p.slug === value)?.id ?? value;
  if (name === "product")
    return (
      "/catalog/" +
      encodeURIComponent(id(params.get("id") || hash.slice(1) || "safari"))
    );
  if (name === "order" && params.has("product"))
    params.set("product", id(params.get("product")));
  return {
    pathname: name === "index" ? "/" : "/" + name,
    search: params.toString(),
    hash,
  };
}
