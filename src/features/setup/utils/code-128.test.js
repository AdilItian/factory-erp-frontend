import assert from 'node:assert/strict';
import { test } from 'node:test';
import { code128 } from './code-128.js';

const SYMBOL = 11;
const STOP = 13;
const symbolsIn = (code) => (code.width - STOP) / SYMBOL;

test('letters take one symbol each, with a start and a check symbol', () => {
  assert.equal(symbolsIn(code128('POLO-PIQUE')), 12);
});

test('digits take one symbol for two, and an odd last digit is kept', () => {
  assert.equal(symbolsIn(code128('12345678')), 6);
  assert.equal(symbolsIn(code128('8901001001001')), 10);
});

test('text that cannot be written has no barcode', () => {
  assert.equal(code128(''), null);
  assert.equal(code128('ٹائل'), null);
});
