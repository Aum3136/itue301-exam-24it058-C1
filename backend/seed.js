require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

const hubs = [
  {
    name: 'Vadodara Central Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad SG Highway Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Rajkot Kalawad Hub',
    city: 'Rajkot',
    pincode: '360005',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(hubs);
    console.log(`Seeded ${inserted.length} Gujarat hubs.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedHubs();
