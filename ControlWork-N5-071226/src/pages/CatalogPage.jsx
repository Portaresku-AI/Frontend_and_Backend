import { useSearchParams } from "react-router-dom";
import { selectProducts } from "../utils/shop";
import { ProductList } from "../components/ProductCard";
export default function CatalogPage({ shop }) {
  const [params, set] = useSearchParams(),
    filters = Object.fromEntries(params);
  function change(k, v) {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    set(next, { replace: true });
  }
  const items = selectProducts(shop.products, filters);
  return (
    <section className="section container">
      <p className="eyebrow">КОЛЛЕКЦИЯ ВПЕЧАТЛЕНИЙ</p>
      <h1>Приключение — на ваш выбор.</h1>
      <p className="muted">
        От первого шага на остров до маленького сувенира на память.
      </p>
      <div className="catalog-layout">
        <aside className="filter-panel">
          <h2>Найти своё</h2>
          <form
            id="catalog-filters"
            onSubmit={(e) => e.preventDefault()}
            onReset={(e) => {
              e.preventDefault();
              set({});
            }}
          >
            <label htmlFor="search">Название предложения</label>
            <input
              type="search"
              id="search"
              placeholder="Например, дневник"
              value={filters.q || ""}
              onChange={(e) => change("q", e.target.value)}
            />
            <label htmlFor="category">Категория</label>
            <select
              id="category"
              value={filters.category || ""}
              onChange={(e) => change("category", e.target.value)}
            >
              <option value="">Все предложения</option>
              {[
                ...new Map(
                  shop.products.map((p) => [p.category, p.categoryName]),
                ),
              ].map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <label htmlFor="sort">Сортировка</label>
            <select
              id="sort"
              value={filters.sort || ""}
              onChange={(e) => change("sort", e.target.value)}
            >
              <option value="">Выбор парка</option>
              <option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option>
              <option value="title">По названию</option>
            </select>
            <label className="check">
              <input
                id="available"
                type="checkbox"
                checked={!!filters.available}
                onChange={(e) =>
                  change("available", e.target.checked ? "1" : "")
                }
              />
              Только в наличии
            </label>
            <button className="button secondary" type="reset">
              Сбросить фильтры
            </button>
          </form>
        </aside>
        <div className="catalog-results">
          <p id="catalog-count" role="status">
            Найдено: {items.length} из {shop.products.length}
          </p>
          {items.length ? (
            <ProductList catalog items={items} shop={shop} />
          ) : (
            <section className="panel">
              <h2>Следов не найдено</h2>
              <p>
                Попробуйте другое название или вернитесь ко всем предложениям.
              </p>
              <button
                className="button"
                onClick={() => {
                  set({});
                  document.getElementById("search").focus();
                }}
              >
                Показать весь каталог
              </button>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
