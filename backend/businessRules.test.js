const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCharge, isNextStatus } = require('./businessRules');

test('calculates standard and express parcel charges to the nearest rupee', () => {
  assert.equal(calculateCharge(2, 'standard'), 90);
  assert.equal(calculateCharge(2, 'express'), 135);
  assert.equal(calculateCharge(0.1, 'express'), 78);
});

test('accepts only the immediately following delivery status', () => {
  assert.equal(isNextStatus('booked', 'in-transit'), true);
  assert.equal(isNextStatus('booked', 'out-for-delivery'), false);
  assert.equal(isNextStatus('delivered', 'delivered'), false);
  assert.equal(isNextStatus('cancelled', 'delivered'), false);
});
