require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  const hubs = [
    { name: 'Chandigarh Central', city: 'Chandigarh', pincode: '160017', isOperational: true },
    { name: 'Mohali Hub', city: 'Mohali', pincode: '160055', isOperational: true },
    { name: 'Panchkula Hub', city: 'Panchkula', pincode: '134109', isOperational: false }
  ];
  for (const hub of hubs) {
    await Hub.findOneAndUpdate({ name: hub.name }, hub, { upsert: true, new: true, runValidators: true });
  }
  console.log('Seeded three SwiftParcel hubs');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Unable to seed hubs:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
