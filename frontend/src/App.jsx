import { useEffect, useState } from 'react';

const API = 'https://travel-planner-diksha.onrender.com/api/trip';

export default function App() {
  const [trip, setTrip] = useState(null);
  const [budget, setBudget] = useState(null);
  const [selectedDest, setSelectedDest] = useState(null);

  const [budgetInput, setBudgetInput] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeNotes, setPlaceNotes] = useState('');
  const [actForm, setActForm] = useState({ day: 1, time: '11:00 AM', title: '', location: '', estimatedCost: '', actualCost: '' });
  const [docForm, setDocForm] = useState({ title: '', type: 'Ticket', referenceCode: '', notes: '' });

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am your AI Trip Assistant. Try "Add Rooftop Dinner for 1200 on Day 2" or ask "How is my budget?"' }
  ]);

  const fetchTrip = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setTrip(data.trip);
    setBudget(data.budgetSummary);
    setBudgetInput(data.trip.totalBudget);
    if (!selectedDest && data.trip.destinations.length > 0) {
      setSelectedDest(data.trip.destinations[0]);
    }
  };

  useEffect(() => {
    fetchTrip();
  }, []);

  const syncState = (data) => {
    setTrip(data.trip);
    setBudget(data.budgetSummary);
  };

  const updateTotalBudget = async (e) => {
    e.preventDefault();
    const res = await fetch(API, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalBudget: Number(budgetInput) })
    });
    syncState(await res.json());
  };

  const addDestination = async (e) => {
    e.preventDefault();
    if (!placeQuery.trim()) return;
    const res = await fetch(`${API}/destinations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: placeQuery, notes: placeNotes })
    });
    const data = await res.json();
    syncState(data);
    setSelectedDest(data.trip.destinations[data.trip.destinations.length - 1]);
    setPlaceQuery('');
    setPlaceNotes('');
  };

  const deleteDestination = async (id) => {
    const res = await fetch(`${API}/destinations/${id}`, { method: 'DELETE' });
    syncState(await res.json());
  };

  const addActivity = async (e) => {
    e.preventDefault();
    if (!actForm.title.trim()) return;
    const res = await fetch(`${API}/itinerary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(actForm)
    });
    syncState(await res.json());
    setActForm({ day: 1, time: '11:00 AM', title: '', location: '', estimatedCost: '', actualCost: '' });
  };

  const updateActivityCost = async (id, field, value) => {
    const res = await fetch(`${API}/itinerary/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: Number(value) || 0 })
    });
    syncState(await res.json());
  };

  const deleteActivity = async (id) => {
    const res = await fetch(`${API}/itinerary/${id}`, { method: 'DELETE' });
    syncState(await res.json());
  };

  const addDocument = async (e) => {
    e.preventDefault();
    if (!docForm.title.trim()) return;
    const res = await fetch(`${API}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(docForm)
    });
    syncState(await res.json());
    setDocForm({ title: '', type: 'Ticket', referenceCode: '', notes: '' });
  };

  const sendChat = async (textOverride) => {
    const text = (textOverride || chatInput).trim();
    if (!text) return;
    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setChatInput('');
    const res = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    setMessages((prev) => [...prev, { sender: 'bot', text: data.reply }]);
    syncState(data);
  };

  if (!trip || !budget) return <div className="app">Loading Travel Planner...</div>;

  const mapQuery = selectedDest
    ? `${selectedDest.lat},${selectedDest.lng}`
    : '26.9239,75.8267';

  return (
    <div className="app">
      <header className="header">
        <div className="header-top">
          <div>
            <h1>{trip.title}</h1>
            <small>{trip.startDate} to {trip.endDate}</small>
          </div>
          <form onSubmit={updateTotalBudget} className="form-row" style={{ marginBottom: 0 }}>
            <input
              type="number"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="Total Budget"
              style={{ width: 130 }}
            />
            <button type="submit">Update Budget</button>
          </form>
        </div>

        <div className="budget-stats">
          <div className="budget-stat"><strong>Trip Budget:</strong> ₹{budget.totalBudget}</div>
          <div className="budget-stat"><strong>Estimated:</strong> ₹{budget.totalEstimated}</div>
          <div className="budget-stat"><strong>Actual Spent:</strong> ₹{budget.totalActual}</div>
          <div className="budget-stat"><strong>Remaining:</strong> ₹{budget.remaining}</div>
          <div className="budget-stat"><strong>Used:</strong> {budget.rawPercent}%</div>
        </div>

        <div className="progress-track">
          <div
            className={`progress-fill status-${budget.status}`}
            style={{ width: `${budget.percentUsed}%` }}
          />
        </div>
      </header>

      <div className="grid">
        <div>
          <section className="card">
            <h2>
              Interactive Map
              {selectedDest && <span className="badge">Pinned: {selectedDest.name}</span>}
            </h2>
            <iframe
              title="Trip Map"
              className="map-frame"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=13&output=embed`}
            />
            <form onSubmit={addDestination} className="form-row">
              <input
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="Search place (e.g., Goa, Paris, Jaipur)"
                style={{ flex: 1 }}
              />
              <input
                value={placeNotes}
                onChange={(e) => setPlaceNotes(e.target.value)}
                placeholder="Personal notes..."
                style={{ flex: 1 }}
              />
              <button type="submit">Pin Place</button>
            </form>

            <div className="dest-grid">
              {trip.destinations.map((dest) => (
                <div key={dest._id} className="dest-card">
                  <h3>{dest.name}</h3>
                  <p style={{ fontSize: '0.82rem', color: '#475569' }}>{dest.address}</p>
                  <p style={{ fontSize: '0.85rem', margin: '4px 0' }}>⭐ {dest.rating} / 5</p>
                  {dest.notes && <p style={{ fontSize: '0.82rem', fontStyle: 'italic' }}>"{dest.notes}"</p>}
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <button className="btn-sm btn-outline" onClick={() => setSelectedDest(dest)}>Pin on Map</button>
                    <button className="btn-sm btn-danger" onClick={() => deleteDestination(dest._id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Travel Documents</h2>
            <form onSubmit={addDocument} className="form-row">
              <input value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} placeholder="Doc title (e.g., Flight Ticket)" />
              <select value={docForm.type} onChange={(e) => setDocForm({ ...docForm, type: e.target.value })}>
                <option>Ticket</option>
                <option>Hotel</option>
                <option>ID / Visa</option>
                <option>Other</option>
              </select>
              <input value={docForm.referenceCode} onChange={(e) => setDocForm({ ...docForm, referenceCode: e.target.value })} placeholder="Ref / PNR Code" style={{ width: 130 }} />
              <button type="submit">Save Doc</button>
            </form>
            {trip.documents.map((doc) => (
              <div key={doc._id} style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <strong>{doc.title}</strong> <span className="badge">{doc.type}</span>
                  {doc.notes && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{doc.notes}</div>}
                </div>
                <code>{doc.referenceCode}</code>
              </div>
            ))}
          </section>
        </div>

        <div>
          <section className="card">
            <h2>Itinerary Timeline (Budget vs. Actual)</h2>
            <form onSubmit={addActivity} className="form-row">
              <input type="number" min="1" value={actForm.day} onChange={(e) => setActForm({ ...actForm, day: e.target.value })} placeholder="Day" style={{ width: 65 }} />
              <input value={actForm.time} onChange={(e) => setActForm({ ...actForm, time: e.target.value })} placeholder="Time" style={{ width: 95 }} />
              <input value={actForm.title} onChange={(e) => setActForm({ ...actForm, title: e.target.value })} placeholder="Activity title" style={{ flex: 1 }} />
              <input type="number" value={actForm.estimatedCost} onChange={(e) => setActForm({ ...actForm, estimatedCost: e.target.value })} placeholder="Est. ₹" style={{ width: 85 }} />
              <button type="submit">Add</button>
            </form>

            <div className="timeline">
              {trip.itinerary.map((item) => (
                <div key={item._id} className="timeline-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span className="badge">Day {item.day} • {item.time}</span>
                      <strong style={{ marginLeft: 8 }}>{item.title}</strong>
                    </div>
                    <button className="btn-sm btn-danger" onClick={() => deleteActivity(item._id)}>✕</button>
                  </div>
                  {item.location && <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 4 }}>📍 {item.location}</div>}
                  <div className="cost-inputs">
                    <label>
                      Est. ₹
                      <input
                        type="number"
                        defaultValue={item.estimatedCost}
                        onBlur={(e) => updateActivityCost(item._id, 'estimatedCost', e.target.value)}
                      />
                    </label>
                    <label>
                      Actual ₹
                      <input
                        type="number"
                        defaultValue={item.actualCost}
                        onBlur={(e) => updateActivityCost(item._id, 'actualCost', e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>AI Trip Assistant (Chatbot)</h2>
            <div className="chips">
              <span className="chip" onClick={() => sendChat('Add Rooftop Dinner for 1200 on Day 2')}>+ Quick-Add Dinner</span>
              <span className="chip" onClick={() => sendChat('How is my budget?')}>Check Budget</span>
              <span className="chip" onClick={() => sendChat('Give me packing tips')}>Packing Tips</span>
              <span className="chip" onClick={() => sendChat('Trip summary')}>Trip Summary</span>
            </div>
            <div className="chat-box">
              {messages.map((m, idx) => (
                <div key={idx} className={`msg msg-${m.sender}`}>{m.text}</div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendChat(); }} className="form-row" style={{ marginBottom: 0 }}>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder='Try: "Add Museum Visit for 400 on Day 2"'
                style={{ flex: 1 }}
              />
              <button type="submit">Send</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}