import { Link, NavLink } from "react-router-dom";
import { ProductList } from "./ProductCard";
import OrderPage from "../pages/OrderPage";
export function Header({ count }) {
  const menu = (
    <ul className="menu">
      {[
        ["/", "Парк"],
        ["/catalog", "Каталог"],
        ["/catalog/2", "Предложения"],
        ["/contacts", "Контакты"],
        ["/welcome", "Ворота парка"],
        ["/order", "Заявка"],
        ["/favorites", "Избранное"],
        ["/cart", "Корзина"],
      ].map(([path, name]) => (
        <li key={path}>
          <NavLink end to={path}>
            {name}
            {path === "/cart" && (
              <>
                {" "}
                <span data-cart-count="">{count}</span>
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/">
            <img
              src="/images/logo-film-480.webp"
              width="1472"
              height="828"
              alt="Jurassic Park"
            />
            <span>
              ОСТРОВ
              <br />
              ОТКРЫТИЙ
            </span>
          </Link>
          <nav className="desktop-nav" aria-label="Основное меню">
            {menu}
          </nav>
          <details
            className="mobile-nav"
            onClick={(e) => {
              if (e.target.closest("a")) e.currentTarget.open = false;
            }}
          >
            <summary>Меню сайта</summary>
            <nav aria-label="Мобильное меню">{menu}</nav>
          </details>
        </div>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      {" "}
      <div className="container">
        {" "}
        <div className="footer-grid">
          {" "}
          <div>
            {" "}
            <Link className="footer-brand" to="/welcome">
              JURASSIC PARK
            </Link>{" "}
            <p>
              {" "}
              Учебный фан-проект · 2026
              <br />
              Вымышленный парк. Билеты и товары не продаются.{" "}
            </p>{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="eyebrow">Исследуйте</p>{" "}
            <Link to="/catalog">Каталог приключений</Link>
            <Link to="/#faq">Вопросы и ответы</Link>{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="eyebrow">Перед путешествием</p>{" "}
            <Link to="/contacts">Центр посетителей</Link>
            <Link to="/#about">О нашем острове</Link>{" "}
          </div>{" "}
        </div>{" "}
        <div className="footer-bottom">
          {" "}
          <span>Древний мир. Новые открытия.</span>
          <Link to="#top">Наверх ↑</Link>{" "}
        </div>{" "}
      </div>{" "}
    </footer>
  );
}
export function HomePage({ shop }) {
  return (
    <>
      <section className="hero">
        {" "}
        <picture>
          <source
            type="image/webp"
            srcSet=" /images/hero-640.webp 640w, /images/hero-1280.webp 1280w, /images/hero-1920.webp 1920w "
            sizes="100vw"
          />{" "}
          <img
            src="/images/hero-1920.webp"
            alt="Динозавры в тропической долине парка"
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </picture>{" "}
        <div className="container hero-content">
          {" "}
          <p className="eyebrow">ПРИКЛЮЧЕНИЕ НАЧИНАЕТСЯ ЗДЕСЬ</p>{" "}
          <h1>
            Мир, который
            <br />
            вы видели
            <br />
            только <em>в кино.</em>
          </h1>{" "}
          <p className="hero-lead">
            {" "}
            Оставьте привычное за воротами. Вас ждут древние гиганты,
            тропические леса и открытия на каждом шагу.{" "}
          </p>{" "}
          <div className="actions">
            {" "}
            <Link className="button" to="/catalog">
              Выбрать приключение ↗
            </Link>
            <Link className="button secondary" to="#about">
              Узнать о парке
            </Link>{" "}
          </div>{" "}
          <p className="hero-caption">СЕКТОР 04 / ДОЛИНА ГИГАНТОВ</p>{" "}
        </div>{" "}
      </section>
      <div className="park-strip">
        {" "}
        <div className="container three-grid">
          {" "}
          <p>01 · Остров вне времени</p> <p>02 · Приключения с рейнджером</p>{" "}
          <p>03 · Воспоминания с собой</p>{" "}
        </div>{" "}
      </div>
      <section className="section container">
        {" "}
        <div className="section-heading">
          {" "}
          <div>
            {" "}
            <p className="eyebrow">ВАШ ПРОПУСК В ДРУГОЙ МИР</p>{" "}
            <h2>Выберите свою историю</h2>{" "}
          </div>{" "}
          <Link to="/catalog">Весь каталог ↗</Link>{" "}
        </div>{" "}
        <ProductList items={shop.products.slice(0, 3)} shop={shop} home />{" "}
      </section>
      <section className="section toned" id="about">
        {" "}
        <div className="container split">
          {" "}
          <div>
            {" "}
            <p className="eyebrow">НЕ ПРОСТО ПРОГУЛКА</p>{" "}
            <h2>
              На шаг ближе
              <br />к <em>невозможному.</em>
            </h2>{" "}
            <p className="muted">
              {" "}
              Jurassic Park — воображаемый остров, где любопытство становится
              маршрутом. Встретьте древних гигантов, примерьте роль палеонтолога
              и увезите частичку приключения.{" "}
            </p>{" "}
            <button
              className="button secondary"
              data-dialog="visit-dialog"
              onClick={() =>
                document.getElementById("visit-dialog").showModal()
              }
            >
              {" "}
              Перед посещением ↗{" "}
            </button>{" "}
          </div>{" "}
          <div className="features">
            {" "}
            <article>
              {" "}
              <h3>01 / Открывайте в своём ритме</h3>{" "}
              <p>
                {" "}
                Самостоятельная прогулка или экспедиция с проводником —
                выбирайте формат по настроению.{" "}
              </p>{" "}
            </article>{" "}
            <article>
              {" "}
              <h3>02 / Узнавайте через опыт</h3>{" "}
              <p>
                {" "}
                От наблюдения за гигантами до работы с учебными
                окаменелостями.{" "}
              </p>{" "}
            </article>{" "}
            <article>
              {" "}
              <h3>03 / Сохраняйте впечатления</h3>{" "}
              <p>Фигурки, янтарные мотивы и дневники для новых историй.</p>{" "}
            </article>{" "}
          </div>{" "}
        </div>{" "}
      </section>
      <section className="section container split" id="faq">
        {" "}
        <div>
          {" "}
          <p className="eyebrow">ПОЛЕЗНО ЗНАТЬ</p>{" "}
          <h2>Перед первым открытием</h2>{" "}
          <Link to="/contacts">Центр посетителей ↗</Link>{" "}
        </div>{" "}
        <div className="faq">
          {" "}
          <details>
            {" "}
            <summary>Как выбрать первое приключение?</summary>{" "}
            <p>
              {" "}
              Для спокойного знакомства подойдёт «День в парке». Дневной вход
              уже включён в экспедицию «Тираннозавр».{" "}
            </p>{" "}
          </details>{" "}
          <details>
            {" "}
            <summary>Можно ли приехать с детьми?</summary>{" "}
            <p>
              {" "}
              Прогулка — 0+, лаборатория — 6+, сафари — 12+. Дети путешествуют
              со взрослым.{" "}
            </p>{" "}
          </details>{" "}
          <details>
            {" "}
            <summary>Как получить сувениры?</summary>{" "}
            <p>
              {" "}
              В учебном сценарии сувениры выдаются в магазине у центра
              посетителей.{" "}
            </p>{" "}
          </details>{" "}
          <details>
            {" "}
            <summary>Будет ли заявка отправлена?</summary>{" "}
            <p>
              {" "}
              Нет. Это учебный интерфейс без сервера и платежей. Черновик заявки
              хранится только в вашем браузере до очистки.{" "}
            </p>{" "}
          </details>{" "}
        </div>{" "}
      </section>
      <dialog id="visit-dialog" aria-labelledby="visit-title">
        {" "}
        <h2 id="visit-title">Перед экспедицией</h2>{" "}
        <p>
          {" "}
          Наденьте удобную закрытую обувь и возьмите воду. Приходите за 20 минут
          до начала.{" "}
        </p>{" "}
        <ul>
          {" "}
          <li>Не сходите с обозначенных маршрутов.</li>{" "}
          <li>Дети путешествуют со взрослым.</li>{" "}
          <li>На сафари следуйте указаниям рейнджера.</li>{" "}
        </ul>{" "}
        <p className="muted">Это сценарий вымышленного парка.</p>{" "}
        <form method="dialog">
          {" "}
          <button className="button" autoFocus>
            Понятно
          </button>{" "}
        </form>{" "}
      </dialog>
    </>
  );
}
export function Contacts() {
  return (
    <>
      <section className="section container">
        {" "}
        <p className="eyebrow">ВСТРЕТИМСЯ У ВОРОТ</p> <h1>Центр посетителей</h1>{" "}
        <div className="split">
          {" "}
          <section className="panel">
            {" "}
            <h2>Ваш ориентир на острове</h2>{" "}
            <address>
              {" "}
              <p>
                {" "}
                Остров Нублар, Южные ворота,
                <br />
                центр посетителей Jurassic Park{" "}
              </p>{" "}
              <p>
                {" "}
                <a href="mailto:hello@jurassic-park.example">
                  hello@jurassic-park.example
                </a>{" "}
              </p>{" "}
            </address>{" "}
            <p>
              Ежедневно, 09:00–19:00
              <br />
              Последний вход — в 17:00.
            </p>{" "}
            <p className="muted">Адрес и контакты вымышлены.</p>{" "}
          </section>{" "}
          <section className="panel island">
            {" "}
            <h2>Маршрут по острову</h2>{" "}
            <ol className="route">
              {" "}
              <li>Южные ворота — начало путешествия</li>{" "}
              <li>Центр посетителей — встреча с рейнджером</li>{" "}
              <li>Долина гигантов — прогулочная тропа</li>{" "}
              <li>Исследовательский сектор — сафари и лаборатория</li>{" "}
            </ol>{" "}
          </section>{" "}
        </div>{" "}
        <section className="feedback">
          {" "}
          <h2>Спросите рейнджера</h2>{" "}
          <p className="muted">
            {" "}
            Учебная обратная связь. Сообщение никуда не отправляется.{" "}
          </p>{" "}
          <OrderPage feedback />{" "}
        </section>{" "}
      </section>
    </>
  );
}
export function Welcome() {
  return (
    <>
      <section className="welcome">
        {" "}
        <picture>
          <source
            type="image/webp"
            srcSet=" /images/hero-640.webp 640w, /images/hero-1280.webp 1280w, /images/hero-1920.webp 1920w "
            sizes="100vw"
          />{" "}
          <img
            src="/images/hero-1920.webp"
            alt=""
            width="1536"
            height="1024"
            fetchPriority="high"
          />
        </picture>{" "}
        <div className="container welcome-content">
          {" "}
          <p className="eyebrow">ДОБРО ПОЖАЛОВАТЬ НА ОСТРОВ</p>{" "}
          <img
            className="welcome-logo"
            src="/images/logo-film-960.webp"
            width="1472"
            height="828"
            alt="Логотип Jurassic Park из фильма"
          />{" "}
          <h1 className="visually-hidden">Добро пожаловать в Jurassic Park</h1>{" "}
          <p>Некоторые миры стоит увидеть своими глазами.</p>{" "}
          <Link className="button" to="/">
            Начнём →
          </Link>{" "}
          <p className="muted">
            Откройте ворота. Найдите своё приключение.
          </p>{" "}
        </div>{" "}
      </section>
    </>
  );
}
