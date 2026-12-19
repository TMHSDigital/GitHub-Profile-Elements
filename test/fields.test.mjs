// A design that takes your text needs a catalog entry (custom: true), a generator with defaults in
// src/svg.mjs, and builder fields (FIELDS in src/svg.mjs). These tests check that the three agree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELDS, fieldsFor, DEFAULTS, DESIGN_DEFAULTS, GENERATORS } from '../src/svg.mjs';
import { svgs } from '../src/catalog.mjs';

const custom = Object.values(svgs).flat().filter((e) => e.custom).map((e) => e.id);
const TYPES = {
  text: (v) => typeof v === 'string',
  lines: (v) => Array.isArray(v) && v.every((x) => typeof x === 'string'),
  list: (v) => Array.isArray(v) && v.every((x) => ['string', 'number'].includes(typeof x)),
  langs: (v) => Array.isArray(v) && v.every((x) => Array.isArray(x) && x.length === 3 && /^[0-9a-f]{6}$/i.test(x[1]) && typeof x[2] === 'number'),
  skills: (v) => Array.isArray(v) && v.every((x) => Array.isArray(x) && x.length === 2 && typeof x[1] === 'number'),
};
const defaultFor = (id, key) => (DESIGN_DEFAULTS[id] && key in DESIGN_DEFAULTS[id] ? DESIGN_DEFAULTS[id][key] : DEFAULTS[key]);

test('every customizable design has a generator and builder fields', () => {
  assert.ok(custom.length > 10);
  for (const id of custom) {
    assert.equal(typeof GENERATORS[id], 'function', `${id}: no generator in GENERATORS`);
    assert.ok(fieldsFor(id).length, `${id}: no fields, so the builder shows no inputs`);
  }
});

test('fields only name designs that exist and take your text', () => {
  for (const id of Object.keys(FIELDS)) if (id !== 'base') assert.ok(custom.includes(id), `FIELDS has ${id}, which is not a custom: true element in the catalog`);
  for (const id of Object.keys(DESIGN_DEFAULTS)) assert.ok(custom.includes(id), `DESIGN_DEFAULTS has ${id}, which is not a custom: true element`);
});

test('every field has a default of the right shape', () => {
  for (const id of custom) {
    for (const [key, label, type] of fieldsFor(id)) {
      assert.ok(TYPES[type], `${id}.${key}: unknown field type ${type}`);
      assert.ok(label, `${id}.${key}: no label`);
      const v = defaultFor(id, key);
      assert.notEqual(v, undefined, `${id}.${key}: not in DEFAULTS or DESIGN_DEFAULTS, so the builder would stop`);
      assert.ok(TYPES[type](v), `${id}.${key}: default ${JSON.stringify(v)} is not a ${type} value`);
    }
  }
  for (const [id, own] of Object.entries(DESIGN_DEFAULTS)) {
    for (const key of Object.keys(own)) assert.ok(fieldsFor(id).some(([k]) => k === key), `DESIGN_DEFAULTS.${id}.${key} has no field to show it`);
  }
});

test('every field changes what its design draws', () => {
  const sample = { text: 'Zqxwv', lines: ['Zqxwv one', 'Zqxwv two'], list: ['Zqxwv', 'Kplm'], langs: [['Zqxwv', '123456', 60], ['Kplm', '654321', 40]], skills: [['Zqxwv', 61], ['Kplm', 33]] };
  const special = { color: '123456', week: [9, 1, 9, 1, 9, 1, 9], level: '77', count: '9876', prNumber: '999', uptime: '12.34%' };
  for (const id of custom) {
    const base = Object.fromEntries(fieldsFor(id).map(([k]) => [k, defaultFor(id, k)]));
    const before = GENERATORS[id]({ ...base, theme: 'night' });
    for (const [key, , type] of fieldsFor(id)) {
      const after = GENERATORS[id]({ ...base, [key]: special[key] ?? sample[type], theme: 'night' });
      assert.notEqual(after, before, `${id}: changing ${key} changes nothing, so the generator doesn't read it`);
    }
  }
});

test('"Now playing" opens with its own sample text, not the focus timer\'s', () => {
  assert.equal(defaultFor('anim-equalizer', 'playing'), 'Music for Airports, Brian Eno');
  assert.equal(defaultFor('anim-focus', 'playing'), DEFAULTS.playing);
});
