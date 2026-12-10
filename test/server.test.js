const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeRefinedProfile,
  normalizeSearchFilters,
  parseModelJson
} = require('../server');

test('search filters require a valid state and age', () => {
  assert.throws(() => normalizeSearchFilters({ state: 'Delhi', age: 0 }), /between 1 and 120/);
  assert.throws(() => normalizeSearchFilters({ age: 25 }), /State is required/);

  assert.deepEqual(normalizeSearchFilters({ state: 'Delhi', age: 25, student: false }), {
    state: 'Delhi',
    age: 25,
    city: null,
    income: null,
    student: false,
    gender: null,
    occupation: null,
    caste: null,
    disability: null
  });
});

test('model JSON parsing accepts fenced JSON and rejects malformed output', () => {
  assert.deepEqual(parseModelJson('```json\n[{"title":"Example"}]\n```', '[', ']'), [
    { title: 'Example' }
  ]);
  assert.throws(() => parseModelJson('not JSON', '[', ']'), /invalid JSON/);
});

test('refined profile readiness is based on validated state and age', () => {
  const profile = normalizeRefinedProfile({ state: ' Delhi ', age: 25, ready: false });
  assert.equal(profile.state, 'Delhi');
  assert.equal(profile.ready, true);
  assert.deepEqual(profile.missing_required, []);

  const incomplete = normalizeRefinedProfile({ state: null, age: 'unknown' });
  assert.equal(incomplete.ready, false);
  assert.deepEqual(incomplete.missing_required, ['state', 'age']);
});
