# Ключи китайского

Тренажёр для изучения всех 214 ключей китайской письменности — от самых нужных к редким.
Уровни, карточки с интервальным повторением, тесты, поиск ключа в иероглифе и рисование черт.

Сайт статический: `index.html` + данные. Прогресс хранится в браузере; между устройствами переносится кодом.

## Обновить данные о чертах
```bash
node tools/build-strokes.mjs <папка с JSON из npm-пакета hanzi-writer-data>
```
Скрипт заодно проверяет, что в `radicals.js` все 214 ключей.

## Чужой код и данные
- [Hanzi Writer](https://github.com/chanind/hanzi-writer) — MIT, © David Chanin (`hanzi-writer.min.js`).
- Данные о чертах — [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) на основе [Make Me a Hanzi](https://github.com/skishore/makemeahanzi), лицензия Arphic Public License (`strokes.js`).
