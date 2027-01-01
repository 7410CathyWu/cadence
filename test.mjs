import test from 'node:test';
import assert from 'node:assert/strict';
import {counterpart, remapPairs} from './src/bilingual.js';

const en = 'After rain', zh = '雨后';
const pair = {en_start:6,en_end:10,en_quote:'rain',zh_start:0,zh_end:1,zh_quote:'雨',level:'sentence'};
test('keep both languages aligned after an insertion', () => {
  const edited = 'After light rain';
  const pairs = remapPairs([pair],'en',en,edited);
  assert.equal(counterpart(pairs,'zh',0,1,edited,zh).start,12);
  assert.equal(counterpart(pairs,'en',12,16,edited,zh).end,1);
});
test('discard stale matches', () => {
  assert.equal(counterpart([pair],'en',6,10,'After snow',zh),null);
});
test('a portfolio visit forgets notes on reload', async () => {
  globalThis.location = {search:'?portfolio=en'};
  const first = await import('./src/visit.js?first');
  first.personalStorage().setItem('note','rain');
  assert.equal(first.personalStorage().getItem('note'),'rain');
  const reload = await import('./src/visit.js?reload');
  assert.equal(reload.personalStorage().getItem('note'),null);
});
