require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Trip = require('./models/Trip');
const { calculateTripBudget } = require('./services/budgetService');
const { searchPlace } = require('./services/mapsService');
const { handleChatMessage } = require('./services/chatbotService');

const app = express();
app.use(cors());
app.use(express.json());

let useMemoryFallback = true;
let memoryTrip = {
  _id: 'default-trip',
  title: 'Jaipur Weekend Getaway',
  startDate: '2026-12-05',
  endDate: '2026-12-07',
  totalBudget: 15000,
  destinations: [
    { _id: 'd1', name: 'Hawa Mahal', address: 'Badi Choupad, Jaipur', rating: 4.6, lat: 26.9239, lng: 75.8267, notes: 'Go early morning for best photos' },
    { _id: 'd2', name: 'Amer Fort', address: 'Devisinghpura, Amer, Jaipur', rating: 4.7, lat: 26.9855, lng: 75.8513, notes: 'Book light show tickets' }
  ],
  itinerary: [
    { _id: 'a1', day: 1, time: '09:00 AM', title: 'Visit Hawa Mahal', location: 'Old City', estimatedCost: 500, actualCost: 450, notes: 'Entry + coffee' },
    { _id: 'a2', day: 1, time: '02:00 PM', title: 'Explore Amer Fort', location: 'Amer', estimatedCost: 1500, actualCost: 1600, notes: 'Guide + entry' }
  ],
  documents: [
    { _id: 'doc1', title: 'Hotel Booking Confirmation', type: 'Hotel', referenceCode: 'JPR-8842', notes: 'Check-in at 12 PM' }
  ]
};

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('Connected to MongoDB');
      useMemoryFallback = false;
    })
    .catch((err) => console.warn('MongoDB unavailable, using in-memory fallback:', err.message));
}

async function getActiveTrip() {
  if (useMemoryFallback) return memoryTrip;
  let trip = await Trip.findOne();
  if (!trip) trip = await Trip.create(memoryTrip);
  return trip;
}

function formatResponse(trip) {
  const plain = trip.toObject ? trip.toObject() : trip;
  plain.itinerary.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
  return { trip: plain, budgetSummary: calculateTripBudget(plain) };
}

app.get('/api/trip', async (req, res) => {
  const trip = await getActiveTrip();
  res.json(formatResponse(trip));
});

app.put('/api/trip', async (req, res) => {
  const { title, startDate, endDate, totalBudget } = req.body;
  const trip = await getActiveTrip();
  if (title !== undefined) trip.title = title;
  if (startDate !== undefined) trip.startDate = startDate;
  if (endDate !== undefined) trip.endDate = endDate;
  if (totalBudget !== undefined && Number(totalBudget) >= 0) trip.totalBudget = Number(totalBudget);
  if (!useMemoryFallback) await trip.save();
  res.json(formatResponse(trip));
});

app.post('/api/trip/destinations', async (req, res) => {
  const { query, notes } = req.body;
  if (!query) return res.status(400).json({ error: 'Place query is required' });
  const place = await searchPlace(query);
  const newDest = { _id: Date.now().toString(), ...place, notes: notes || '' };
  const trip = await getActiveTrip();
  trip.destinations.push(newDest);
  if (!useMemoryFallback) await trip.save();
  res.status(201).json(formatResponse(trip));
});

app.delete('/api/trip/destinations/:id', async (req, res) => {
  const trip = await getActiveTrip();
  trip.destinations = trip.destinations.filter((d) => String(d._id) !== req.params.id);
  if (!useMemoryFallback) await trip.save();
  res.json(formatResponse(trip));
});

app.post('/api/trip/itinerary', async (req, res) => {
  const { day, time, title, location, estimatedCost, actualCost, notes } = req.body;
  if (!title) return res.status(400).json({ error: 'Activity title is required' });
  const trip = await getActiveTrip();
  trip.itinerary.push({
    _id: Date.now().toString(),
    day: Number(day) || 1,
    time: time || '10:00 AM',
    title,
    location: location || '',
    estimatedCost: Math.max(0, Number(estimatedCost) || 0),
    actualCost: Math.max(0, Number(actualCost) || 0),
    notes: notes || ''
  });
  if (!useMemoryFallback) await trip.save();
  res.status(201).json(formatResponse(trip));
});

app.put('/api/trip/itinerary/:id', async (req, res) => {
  const { estimatedCost, actualCost } = req.body;
  const trip = await getActiveTrip();
  const item = trip.itinerary.find((a) => String(a._id) === req.params.id);
  if (!item) return res.status(404).json({ error: 'Activity not found' });
  if (estimatedCost !== undefined) item.estimatedCost = Math.max(0, Number(estimatedCost) || 0);
  if (actualCost !== undefined) item.actualCost = Math.max(0, Number(actualCost) || 0);
  if (!useMemoryFallback) await trip.save();
  res.json(formatResponse(trip));
});

app.delete('/api/trip/itinerary/:id', async (req, res) => {
  const trip = await getActiveTrip();
  trip.itinerary = trip.itinerary.filter((a) => String(a._id) !== req.params.id);
  if (!useMemoryFallback) await trip.save();
  res.json(formatResponse(trip));
});

app.post('/api/trip/documents', async (req, res) => {
  const { title, type, referenceCode, notes } = req.body;
  if (!title) return res.status(400).json({ error: 'Document title is required' });
  const trip = await getActiveTrip();
  trip.documents.push({ _id: Date.now().toString(), title, type: type || 'Ticket', referenceCode: referenceCode || '', notes: notes || '' });
  if (!useMemoryFallback) await trip.save();
  res.status(201).json(formatResponse(trip));
});

app.post('/api/trip/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });
  const trip = await getActiveTrip();
  const result = handleChatMessage(message, trip);
  if (result.mutated && !useMemoryFallback) await trip.save();
  res.json({ reply: result.reply, ...formatResponse(trip) });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));