const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', (parcel) => {
  notifyCustomer(parcel).catch((error) => {
    console.error(`[NOTIFY] failed trackingId=${parcel.trackingId}:`, error);
  });
});

async function notifyCustomer(parcel) {
  const timestamp = () => new Date().toISOString();
  console.log(`[NOTIFY] start ${timestamp()} trackingId=${parcel.trackingId} destination=${parcel.destinationCity} email=${parcel.customerEmail}`);
  await new Promise((resolve) => setTimeout(resolve, 2000));
  console.log(`[NOTIFY] done ${timestamp()} trackingId=${parcel.trackingId}`);
}
