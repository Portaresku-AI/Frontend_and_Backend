import { Link, useParams, useLocation } from "react-router-dom";
import { getProductById } from "../api/productsApi";
import { Photo, Buy, Favorite } from "../components/ProductCard";
import { money } from "../utils/shop";
export default function ProductPage({ shop }) {
  const { productId } = useParams(),
    location = useLocation(),
    p = getProductById(productId, shop.products);
  return (
    <section className="section container">
      <p>
        <Link to={location.state?.back || "/catalog"}>← В каталог</Link>
      </p>
      {!p ? (
        <>
          <h1>Товар не найден</h1>
          <p>Вернитесь в каталог и выберите существующее предложение.</p>
        </>
      ) : (
        <>
          <h1>{p.title}</h1>
          <div className="split">
            <Photo p={p} />
            <div>
              <p className="eyebrow">{p.categoryName}</p>
              <p>{p.description}</p>
              <p className="price">
                {money(p.price)} · {p.unit}
              </p>
              <p className="stock-badge">
                {p.isAvailable ? "В наличии" : "Временно недоступно"}
              </p>
              <div className="actions product-detail-actions">
                <Buy p={p} shop={shop} />
                {p.isAvailable && (
                  <Link
                    className="button secondary"
                    to={"/order?product=" + p.id}
                  >
                    Сразу к заявке ↗
                  </Link>
                )}
                <Favorite p={p} shop={shop} />
              </div>
              <p className="muted">{p.note}</p>
            </div>
          </div>
          <section className="product">
            <h2>Характеристики</h2>
            <div className="table-wrapper">
              <table>
                <caption>Характеристики: {p.title}</caption>
                <thead>
                  <tr>
                    <th scope="col">Параметр</th>
                    <th scope="col">Значение</th>
                  </tr>
                </thead>
                <tbody>
                  {p.specs.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="spec-cards">
              {p.specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <h2>Что включено</h2>
          <ul>
            {p.included.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
