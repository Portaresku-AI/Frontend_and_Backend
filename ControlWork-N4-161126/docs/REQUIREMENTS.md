# Соответствие КР №4

| Требование | Реализация / свидетельство |
| --- | --- |
| Отдельный проект на основе предыдущего | kr4-js-shop основан на kr3-responsive-shop |
| 8–12 объектов одной структуры | 9 объектов в js/data.js; уникальные id, числовые цены |
| Карточки генерирует JS | Shop.productCard, createElement, textContent, append |
| Поиск / категории / сортировка | initCatalog, input/change, filter, sort копии |
| Пустое состояние и счётчик | catalog-empty, catalog-count, кнопка сброса |
| Валидация и сообщения | validation.js; ошибки рядом, aria-invalid, status |
| click/input/change/submit | main.js, catalog.js, cart.js, validation.js |
| DOM API | querySelector, createElement, textContent, classList, append |
| Безопасность | без innerHTML, нормализация localStorage, проверка id |
| Корзина / reduce / localStorage | cart.js, добавление/удаление/количество/сумма |
| Дополнительная логика | PARK10, наличие, динамическая карточка, дата/время |
| Имитация заявки | результат в dialog, очистка формы, без реальной отправки |
| Нет ошибок консоли | docs/test-results.json, все страницы |
| README / автор / структура | документация всех модулей и сценариев |
| История | отдельная .git с реальными этапами |
| Репозиторий в СДО | требуется публикация, инструкция в README |
