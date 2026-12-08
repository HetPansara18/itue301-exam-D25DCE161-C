function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  return Math.round(baseCharge * (serviceType === 'express' ? 1.5 : 1));
}

function isNextStatus(currentStatus, nextStatus) {
  const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
  return flow.indexOf(nextStatus) === flow.indexOf(currentStatus) + 1 && flow.indexOf(currentStatus) >= 0;
}

module.exports = { calculateCharge, isNextStatus };
