const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cachedHubs });
    }
    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, hubs });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    if (typeof req.body.isOperational !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isOperational must be a boolean' });
    }
    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { isOperational: req.body.isOperational },
      { new: true, runValidators: true }
    );
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    cache.del(HUBS_CACHE_KEY);
    return res.json({ success: true, hub });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
