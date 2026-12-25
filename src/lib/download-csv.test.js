import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCsv } from './download-csv.js';

const columns = [
  { key: 'name', header: 'Name' },
  { key: 'value', header: 'Value' }
];

test('quotes commas and quotes, and leaves numbers plain', () => {
  assert.equal(
    toCsv(columns, [{ name: 'Shirt, "slim"', value: -12.5 }]),
    'Name,Value\r\n"Shirt, ""slim""",-12.5'
  );
});

test('stops text from running as a formula', () => {
  assert.equal(toCsv(columns, [{ name: '=1+1', value: null }]), "Name,Value\r\n'=1+1,");
});
