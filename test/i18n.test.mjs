import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LANGS,
  normalizeLang,
  pickLang,
  dirFor,
  num,
  t,
  messageKeys,
  getMessage,
} from '../lib/i18n.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('every message has Persian and English text with matching placeholders', () => {
  for (const key of messageKeys()) {
    for (const lang of LANGS) {
      const text = getMessage(lang, key);
      assert.equal(typeof text, 'string', `${key} (${lang}) should be a string`);
      assert.ok(text.trim().length > 0, `${key} (${lang}) should not be empty`);
    }
    assert.equal(
      placeholders(getMessage('fa', key)),
      placeholders(getMessage('en', key)),
      `placeholders differ for ${key}`
    );
  }
});

test('t interpolates parameters and handles unknown keys', () => {
  assert.equal(t('en', 'frame.badge', { current: '3', total: '10' }), 'Frame 3 of 10');
  assert.equal(t('fa', 'frame.badge', { current: '۳', total: '۱۰' }), 'فریم ۳ از ۱۰');
  assert.equal(t('en', 'result.frames', { count: '15' }), '15 frames');
  assert.equal(t('fa', 'result.frames', { count: '۱۵' }), '۱۵ فریم');
  assert.equal(t('en', 'no.such.key'), 'no.such.key');
  assert.equal(t('fa', 'no.such.key'), 'no.such.key');
});

test('normalizeLang and pickLang handle stored and browser languages', () => {
  assert.equal(normalizeLang('fa'), 'fa');
  assert.equal(normalizeLang('fa-IR'), 'fa');
  assert.equal(normalizeLang('EN-us'), 'en');
  assert.equal(normalizeLang('de'), null);
  assert.equal(normalizeLang(null), null);

  assert.equal(pickLang('fa', 'en-US'), 'fa', 'explicit saved choice wins');
  assert.equal(pickLang('en', 'fa-IR'), 'en', 'explicit saved choice wins');
  assert.equal(pickLang(null, 'fa-IR'), 'fa', 'follows a Persian browser UI');
  assert.equal(pickLang(undefined, 'en-US'), 'en', 'follows an English browser UI');
  assert.equal(pickLang(null, 'de-DE', 'en'), 'en', 'falls back for other languages');
  assert.equal(pickLang(null, null, 'fa'), 'fa');
  assert.equal(pickLang('klingon', 'fa-IR'), 'fa', 'ignores junk saved values');
});

test('num formats digits per language and dirFor mirrors correctly', () => {
  assert.equal(num('en', 3584), '3,584');
  assert.equal(num('en', 1080, { grouped: false }), '1080');
  assert.equal(num('fa', 1080, { grouped: false }), '۱۰۸۰');
  assert.notEqual(num('fa', 1080), '1,080');
  assert.equal(num('en', 1500), '1,500');
  assert.equal(num('fa', 'abc'), 'abc');
  assert.equal(dirFor('fa'), 'rtl');
  assert.equal(dirFor('en'), 'ltr');
});

test('every data-i18n key used by popup.html exists in the dictionary', () => {
  const html = fs.readFileSync(path.join(root, 'popup.html'), 'utf8');
  const keys = [...html.matchAll(/data-i18n(?:-aria-label|-title|-alt)?="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length > 50, `found only ${keys.length} i18n attributes`);
  for (const key of keys) {
    assert.ok(getMessage('fa', key), `missing fa message: ${key}`);
    assert.ok(getMessage('en', key), `missing en message: ${key}`);
  }
  // No static element may be left with a bare text node where an i18n key belongs:
  // spot-check that all UI-bearing ids known to popup.js still exist.
  for (const id of ['langFa', 'langEn', 'pageTitle', 'statusText', 'estimateText', 'startBtnText', 'cancelBtnText']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test('message keys referenced through T(...) in popup.js exist in the dictionary', () => {
  const js = fs.readFileSync(path.join(root, 'popup.js'), 'utf8');
  const prefixes = ['brand', 'lang', 'page', 'preview', 'pill', 'frame', 'status', 'field', 'option', 'advanced', 'toggle', 'estimate', 'btn', 'hint', 'result', 'error'];
  const tokens = [...js.matchAll(/'([a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+)'/g)].map((m) => m[1]);
  const keys = tokens.filter((token) => prefixes.includes(token.split('.')[0]));
  assert.ok(keys.length > 30, `found only ${keys.length} message keys in popup.js`);
  for (const key of keys) {
    assert.ok(getMessage('fa', key), `missing fa message referenced by popup.js: ${key}`);
    assert.ok(getMessage('en', key), `missing en message referenced by popup.js: ${key}`);
  }
});

test('manifest and _locales messages stay in sync for both languages', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.default_locale, 'fa');
  assert.match(manifest.name, /^__MSG_\w+__$/);
  assert.match(manifest.description, /^__MSG_\w+__$/);
  assert.match(manifest.action.default_title, /^__MSG_\w+__$/);

  const refs = ['name', 'description', 'action.default_title'].map((field) =>
    field.split('.').reduce((obj, part) => obj[part], manifest)
  );
  const keyNames = refs.map((ref) => ref.replace(/^__MSG_|__$/g, ''));
  const readLocale = (lang) =>
    JSON.parse(fs.readFileSync(path.join(root, '_locales', lang, 'messages.json'), 'utf8'));
  const fa = readLocale('fa');
  const en = readLocale('en');
  for (const key of keyNames) {
    assert.ok(fa[key] && fa[key].message, `missing fa locale key ${key}`);
    assert.ok(en[key] && en[key].message, `missing en locale key ${key}`);
    assert.notEqual(fa[key].message, en[key].message, `${key} should be localized`);
  }
});
