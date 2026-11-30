var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');

// Test 1: Order #1008 (All 18% GST items, no coupon) matches expected totals
test('Order with all 18% GST items and no coupon matches expected totals', function () {
  var order = {
    id: 1008,
    items: [
      { id: 8, sku: 'BEV-001', name: 'Assam CTC Masala Chai 250g', hsn: '0902', price: 140, qty: 1 },
      { id: 12, sku: 'BEV-003', name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', price: 180, qty: 2 }
    ],
    coupon: '',
    subtotal: 500,
    discount: 0,
    tax: 90,
    total: 590
  };

  var figures = invoice.computeInvoiceFigures(order);
  assert.equal(figures.subtotal, 500);
  assert.equal(figures.discount, 0);
  assert.equal(figures.tax, 90);
  assert.equal(figures.total, 590);
});

// Test 2: Order #1002 (SAVE10 coupon, 5% HSN items)
// Updated from old behaviour (183.60 tax, 120.36 discount, 1083.24 total)
test('Order #1002 calculates 5% GST and applies discount before tax to match ledger', function () {
  var order = {
    id: 1002,
    items: [
      { id: 1, sku: 'GRN-001', name: 'Indrayani Basmati Rice 5kg', hsn: '1006', price: 640, qty: 1 },
      { id: 4, sku: 'OIL-001', name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', price: 190, qty: 2 }
    ],
    coupon: 'SAVE10',
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    total: 963.9
  };

  var figures = invoice.computeInvoiceFigures(order);
  assert.equal(figures.tax, 45.9);
  assert.equal(figures.discount, 102);
  assert.equal(figures.total, 963.9);
});

// Test 3: Order #1004 (SAVE10 coupon with discount cap, 5% HSN items)
// Updated from old behaviour (403.20 tax, 264.32 discount, 2378.88 total)
test('Order #1004 respects ₹150 coupon cap and applies correct 5% HSN slab', function () {
  var order = {
    id: 1004,
    items: [
      { id: 5, sku: 'OIL-002', name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 }
    ],
    coupon: 'SAVE10',
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    total: 2194.5
  };

  var figures = invoice.computeInvoiceFigures(order);
  assert.equal(figures.tax, 104.5);
  assert.equal(figures.discount, 150);
  assert.equal(figures.total, 2194.5);
});

// Test 4: Order #1001 (No coupon, mixed HSN slabs: 5% dal, 18% tea)
// Updated from old behaviour (109.80 tax, 719.80 total)
test('Non-coupon order with mixed HSN slabs calculates per-item tax slabs accurately', function () {
  var order = {
    id: 1001,
    items: [
      { id: 8, sku: 'BEV-001', name: 'Assam CTC Masala Chai 250g', hsn: '0902', price: 140, qty: 2 }, // 18% on 280 = 50.4
      { id: 2, sku: 'GRN-002', name: 'Unpolished Toor Dal 1kg', hsn: '0713', price: 165, qty: 2 }      // 5% on 330 = 16.5 -> total 66.9
    ],
    coupon: '',
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    total: 676.9
  };

  var figures = invoice.computeInvoiceFigures(order);
  assert.equal(figures.tax, 66.9);
  assert.equal(figures.total, 676.9);
});
