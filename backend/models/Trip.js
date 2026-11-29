const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, default: '' },
  rating: { type: Number, default: 4.5 },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  notes: { type: String, default: '' }
});

const activitySchema = new mongoose.Schema({
  day: { type: Number, required: true, min: 1 },
  time: { type: String, default: '10:00 AM' },
  title: { type: String, required: true },
  location: { type: String, default: '' },
  estimatedCost: { type: Number, default: 0, min: 0 },
  actualCost: { type: Number, default: 0, min: 0 },
  notes: { type: String, default: '' }
});

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, default: 'Ticket' },
  referenceCode: { type: String, default: '' },
  notes: { type: String, default: '' }
});

const tripSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    startDate: { type: String, default: '2026-12-01' },
    endDate: { type: String, default: '2026-12-05' },
    totalBudget: { type: Number, required: true, min: 0 },
    destinations: [destinationSchema],
    itinerary: [activitySchema],
    documents: [documentSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', tripSchema);
