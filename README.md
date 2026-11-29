# Travel Planner

An interactive full-stack trip-planning utility built with **React (Vite)**, **Node.js + Express**, and **MongoDB (Mongoose)**. Users can pin destinations on an interactive map, manage a chronological itinerary timeline, store travel documents, track **Budget vs. Actual** spend in real time, and interact with an **AI Trip Assistant**.

---

## Architecture & Core Design
* **Server-Side Business Logic:** All budget calculations, validations, itinerary sorting, place lookups, and chatbot command parsing run strictly on the Express backend (`backend/services/`).
* **Presentation-Only Frontend:** The React frontend (`frontend/src/App.jsx`) handles UI rendering and user interactions, syncing state directly from server responses.
* **Database:** Uses a flexible MongoDB schema (`backend/models/Trip.js`) with nested arrays for `destinations`, `itinerary`, and `documents`, plus an automatic in-memory fallback when `MONGO_URI` is not configured.

---

## Implemented Features
1. **Interactive Map & Destination Cards:** Integrates Google Places/Maps API (`backend/services/mapsService.js` with fallback coordinates) to search, pin, and display place ratings, addresses, and user notes.
2. **Itinerary Timeline:** Chronological, day-by-day activity list with inline **Estimated Cost** and **Actual Cost** inputs.
3. **Budget vs. Actual Tracker:** Server-side `calculateTripBudget()` computes total estimated spend, actual spend, remaining balance, percentage used, and status (`on-track`, `warning`, `over-budget`) to drive the live **Trip Budget** progress bar at the top of the page.
4. **Travel Documents Vault:** Store booking confirmations, tickets, and reference/PNR codes.

### Two Extra Chatbot Features (`backend/services/chatbotService.js`)
1. **Natural Language Quick-Add:** Typing commands like `"Add Rooftop Dinner for 1200 on Day 2"` parses the activity title, estimated cost, and day on the server, appends it to the itinerary, and immediately updates the Trip Budget progress bar.
2. **Smart Trip & Budget Advisor:** Answers natural-language queries about current budget health, remaining spend, trip summaries, and destination-aware packing tips using live trip state.

---

## How to Run Locally

### 1. Start Backend (Port 5001)
```bash
cd backend
npm install
node server.js