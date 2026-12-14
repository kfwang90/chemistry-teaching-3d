import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PAGE_SIZE, clampPage, getPageCount, paginate } from './pagination.js';

const makeItems = (count) => Array.from({ length: count }, (_, index) => index + 1);

describe('pagination', () => {
  it('uses a page size of 10', () => {
    assert.equal(PAGE_SIZE, 10);
  });

  it('returns no pages for an empty list', () => {
    assert.equal(getPageCount(0), 0);
    assert.deepEqual(paginate([], 1), []);
  });

  it('fits up to 10 items on one page', () => {
    const items = makeItems(10);
    assert.equal(getPageCount(items.length), 1);
    assert.deepEqual(paginate(items, 1), items);
  });

  it('starts a second page after 10 items', () => {
    const items = makeItems(11);
    assert.equal(getPageCount(items.length), 2);
    assert.deepEqual(paginate(items, 1), items.slice(0, 10));
    assert.deepEqual(paginate(items, 2), [11]);
  });

  it('splits 25 items into 10, 10 and 5', () => {
    const items = makeItems(25);
    assert.equal(getPageCount(items.length), 3);
    assert.equal(paginate(items, 1).length, 10);
    assert.equal(paginate(items, 2).length, 10);
    assert.deepEqual(paginate(items, 3), [21, 22, 23, 24, 25]);
  });

  it('clamps out-of-range pages', () => {
    const items = makeItems(25);
    assert.deepEqual(paginate(items, 99), items.slice(20));
    assert.deepEqual(paginate(items, 0), items.slice(0, 10));
    assert.equal(clampPage(-3, 3), 1);
    assert.equal(clampPage(9, 3), 3);
    assert.equal(clampPage(1, 0), 1);
  });

  it('supports a custom page size', () => {
    const items = makeItems(5);
    assert.equal(getPageCount(items.length, 2), 3);
    assert.deepEqual(paginate(items, 2, 2), [3, 4]);
    assert.deepEqual(paginate(items, 3, 2), [5]);
  });
});
