import { Link, useLocation } from "react-router-dom";
import { money } from "../utils/shop";
export function Photo({ p }) {
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={
          "/images/" +
          p.image +
          "-480.webp 480w, /images/" +
          p.image +
          "-960.webp 960w"
        }
        sizes="(min-width:1024px) 380px,(min-width:640px) 45vw,92vw"
      />
      <img
        src={"/images/" + p.image + "-960.webp"}
        width="1536"
        height="1024"
        alt={p.title}
        loading="lazy"
      />
    </picture>
  );
}
export function Buy({ p, shop }) {
  return (
    <button
      className="button"
      disabled={!p.isAvailable}
      aria-label={(p.isAvailable ? "В корзину: " : "Недоступно: ") + p.title}
      onClick={() => {
        const n = shop.cart[p.id] || 0;
        if (n >= 10)
          return shop.notify("Максимум 10 единиц одного предложения.");
        shop.quantity(p.id, n + 1);
        shop.notify(p.title + " добавлено в корзину. Количество — " + (n + 1));
      }}
    >
      {p.isAvailable ? "В корзину" : "Недоступно"}
    </button>
  );
}
export function Favorite({ p, shop, compact = false }) {
  const liked = shop.favorites.includes(p.id);
  return (
    <button
      className={compact ? "favorite" : "button secondary"}
      aria-label={"Избранное: " + p.title}
      aria-pressed={liked}
      onClick={() => shop.toggle(p.id)}
    >
      {compact
        ? liked
          ? "♥"
          : "♡"
        : liked
          ? "Убрать из избранного"
          : "В избранное"}
    </button>
  );
}
export default function ProductCard({ p, shop, home }) {
  const location = useLocation(),
    Heading = home ? "h3" : "h2";
  return (
    <article className="park-card">
      <Photo p={p} />
      <Favorite compact p={p} shop={shop} />
      <div className="card-body">
        <p className="eyebrow">{p.categoryName}</p>
        <Heading>{p.title}</Heading>
        <p className="muted">{p.short}</p>
        <p className={"availability" + (p.isAvailable ? "" : " unavailable")}>
          {p.isAvailable ? "В наличии" : "Временно недоступно"}
        </p>
        <p className="price">
          {money(p.price)} · {p.unit}
        </p>
        <div className="card-actions">
          <Link
            className="button secondary"
            aria-label={"Подробнее: " + p.title}
            state={{
              back:
                location.pathname === "/catalog"
                  ? location.pathname + location.search
                  : "/catalog",
            }}
            to={"/catalog/" + p.id}
          >
            Подробнее ↗
          </Link>
          <Buy p={p} shop={shop} />
        </div>
      </div>
    </article>
  );
}
export function ProductList({ items, shop, home = false, catalog = false }) {
  return items.length ? (
    <div
      id={home ? "popular-grid" : catalog ? "catalog-grid" : undefined}
      className={catalog ? "cards catalog-cards" : "cards"}
    >
      {items.map((p) => (
        <ProductCard key={p.id} p={p} shop={shop} home={home} />
      ))}
    </div>
  ) : (
    <p>Здесь пока нет предложений.</p>
  );
}
