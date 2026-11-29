var test = require('node:test');
var assert = require('node:assert/strict');

var orders = require('../lib/orders');
var ledger = require('../lib/ledger');

function order(id, date) {
  return { id: id, date: date, customer: 'Walk-in', status: 'completed', items: [] };
}

test('order history lists newest dates first and restricts a March range to March orders', function () {
  var db = {
    orders: [
      order(1004, '30/01/2022'),
      order(1001, '28/12/2021'),
      order(1008, '15/03/2022')
    ]
  };

  assert.deepEqual(orders.list(db, {}).map(function (item) { return item.id; }), [1008, 1004, 1001]);
  assert.deepEqual(orders.list(db, {
    from: '2022-03-01',
    to: '2022-03-31'
  }).map(function (item) { return item.id; }), [1008]);
});

test('a ₹500 settlement decreases Meera Joshi balance and adds numerically to total settled', function () {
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
});
