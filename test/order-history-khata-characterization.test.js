var test = require('node:test');
var assert = require('node:assert/strict');

var orders = require('../lib/orders');
var ledger = require('../lib/ledger');

function order(id, date) {
  return {
    id: id,
    date: date,
    customer: 'Walk-in',
    status: 'completed',
    items: []
  };
}

test('order history sorts DD/MM/YYYY dates newest first', function () {
  var db = {
    orders: [
      order(1004, '30/01/2022'),
      order(1001, '28/12/2021'),
      order(1008, '15/03/2022')
    ]
  };

  var listed = orders.list(db, {});

  assert.deepEqual(listed.map(function (item) { return item.id; }), [1008, 1004, 1001]);
});

test('a March date range excludes January and December orders', function () {
  var db = {
    orders: [
      order(1004, '30/01/2022'),
      order(1001, '28/12/2021'),
      order(1008, '15/03/2022')
    ]
  };

  var listed = orders.list(db, {
    from: '2022-03-01',
    to: '2022-03-31'
  });

  assert.deepEqual(listed.map(function (item) { return item.id; }), [1008]);
});

test('recording a UI string settlement adds numerically and reduces balance', function () {
  var db = {
    nextSettlementId: 504,
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    settlements: []
  };

  var result = ledger.recordSettlement(db, 1, '500', 'upi', 'March settlement');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.settlements.length, 1);
});
