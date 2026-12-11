// Выгружает словарь src/i18n/ru.ts в таблицу i18n/strings.csv для переводчика.
// Запуск: npm run i18n:export   (нужен Node.js 23.6 или новее)
// Колонки: ключ; русский; смысл; узбекский; английский; новый перевод (пустая — для переводчика).
// Формы множественного числа идут отдельными строками: ключ#one, ключ#few, …
import { mkdirSync, writeFileSync } from 'node:fs';
import { en } from '../src/i18n/en.ts';
import { ru } from '../src/i18n/ru.ts';
import { uz } from '../src/i18n/uz.ts';

const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const rows = [['key', 'ru', 'context', 'uz', 'en', 'translation']];
const form = (v, f) => (v == null ? '' : typeof v === 'string' ? v : (v[f] ?? ''));
for (const [key, [text, note]] of Object.entries(ru)) {
  if (typeof text === 'string') rows.push([key, text, note, form(uz[key], 'other'), form(en[key], 'other'), '']);
  else
    for (const [f, value] of Object.entries(text))
      rows.push([`${key}#${f}`, value, `${note} (форма: ${f})`, form(uz[key], f), form(en[key], f), '']);
}
mkdirSync('i18n', { recursive: true });
// BOM и «;» — чтобы Excel сразу открыл кириллицу по колонкам
writeFileSync('i18n/strings.csv', '﻿' + rows.map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n');
console.log(`i18n/strings.csv: ${rows.length - 1} строк`);
