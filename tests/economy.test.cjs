'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const run = require('../tools/balance.cjs');

test('the spending simulator accounts for gold and scrolls across a campaign', () => {
  const {economy:e, checkpoints:c} = run(1100,'spend','knight','normal');
  assert.ok(c.lich && c.entry && c.king && c.end);
  assert.ok(e.forge > 0 && e.refreshes > 0 && e.mapUsed > 0);
  assert.equal(e.spent, e.shop + e.forge + e.refresh);
  assert.equal(e.earned + e.salvaged - e.spent, c.end.gold);
  for (const key of ['map','tele']) {
    assert.equal(e[key+'Found'] + e[key+'Bought'] - e[key+'Used'], c.end[key]);
    assert.ok(e[key+'Replaced'] > 0);
  }
});

test('paired direct runs retain the same result and leave unreached checkpoints empty', () => {
  const paired = variant => run(1104,false,'knight','normal',false,undefined,undefined,variant);
  const a = paired('control'), b = paired('final');
  assert.equal(a.economy.mapReplaced + a.economy.teleReplaced,0);
  assert.equal(b.economy.spent,0);
  assert.equal(b.state,'dead');
  assert.equal(b.checkpoints.king,undefined);
  assert.equal(b.state,a.state);
  assert.equal(b.depth,a.depth);
  assert.deepEqual(b.totals,a.totals);
  assert.equal(b.checkpoints.end.gold,a.checkpoints.end.gold);
});
