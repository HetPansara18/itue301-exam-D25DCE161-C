const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const { calculateCharge, isNextStatus } = require('../businessRules');

const router = express.Router();

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }
    const weight = Number(weightKg);
    const charge = calculateCharge(weight, serviceType);
    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub.id,
      destinationCity: destinationCity.trim(),
      weightKg: weight,
      serviceType,
      charge
    });
    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity: parcel.destinationCity, customerEmail: customer && customer.email });
    return res.status(201).json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    return res.json({ success: true, parcels });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    return res.json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (!isNextStatus(parcel.status, req.body.status)) {
      return res.status(400).json({ success: false, message: 'Status must move forward exactly one step' });
    }
    parcel.status = req.body.status;
    await parcel.save();
    return res.json({ success: true, parcel });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
