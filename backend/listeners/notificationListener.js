const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start trackingId=${trackingId} at ${new Date().toISOString()}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[NOTIFY] done trackingId=${trackingId} destination=${destinationCity} email=${email} at ${new Date().toISOString()}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error trackingId=${trackingId}:`, err.message);
  }
});
