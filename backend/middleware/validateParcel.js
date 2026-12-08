module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  const weight = Number(weightKg);
  const errors = [];
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity is required');
  if (weightKg === undefined || !Number.isFinite(weight) || weight < 0.1 || weight > 30) errors.push('weightKg must be a number from 0.1 to 30');
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) errors.push('serviceType must be standard or express');
  if (errors.length) return res.status(400).json({ success: false, message: 'Invalid parcel details', errors });
  return next();
};
