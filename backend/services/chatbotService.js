const { calculateTripBudget } = require('./budgetService');

function handleChatMessage(message, trip) {
  const text = (message || '').trim();
  const lower = text.toLowerCase();
  const budget = calculateTripBudget(trip);

  if (lower.startsWith('add ')) {
    const costMatch = text.match(/(?:for|rs\.?|₹|\$)\s*(\d+)/i);
    const dayMatch = text.match(/day\s*(\d+)/i);
    const estimatedCost = costMatch ? Number(costMatch[1]) : 0;
    const day = dayMatch ? Number(dayMatch[1]) : 1;

    let title = text
      .replace(/^add\s+/i, '')
      .replace(/(?:for|rs\.?|₹|\$)\s*\d+/i, '')
      .replace(/on\s+day\s*\d+/i, '')
      .replace(/day\s*\d+/i, '')
      .trim();

    if (!title) title = 'New Activity';

    trip.itinerary.push({
      _id: Date.now().toString(),
      day,
      time: '06:00 PM',
      title,
      location: trip.destinations[0]?.name || 'City Center',
      estimatedCost,
      actualCost: 0,
      notes: 'Added via AI Trip Chatbot'
    });

    const updatedBudget = calculateTripBudget(trip);
    return {
      reply: `Added "${title}" to Day ${day} (Est. ₹${estimatedCost}). Budget is now ${updatedBudget.rawPercent}% used (₹${updatedBudget.remaining} remaining).`,
      mutated: true
    };
  }

  if (lower.includes('budget') || lower.includes('cost') || lower.includes('spend') || lower.includes('money')) {
    const advice =
      budget.status === 'over-budget'
        ? 'You are over budget! Consider trimming optional activities.'
        : budget.status === 'warning'
        ? 'You have used over 80% of your budget—keep an eye on actual costs.'
        : 'Your spending is comfortably on track.';
    return {
      reply: `Trip Budget: ₹${budget.totalBudget} | Estimated: ₹${budget.totalEstimated} | Actual: ₹${budget.totalActual} | Remaining: ₹${budget.remaining} (${budget.rawPercent}% used). ${advice}`,
      mutated: false
    };
  }

  if (lower.includes('pack') || lower.includes('suggest') || lower.includes('tip')) {
    const destNames = trip.destinations.map((d) => d.name).join(', ') || 'your destination';
    return {
      reply: `For ${destNames}: carry comfortable walking shoes, a power bank, and digital copies of your ${trip.documents.length} saved travel doc(s).`,
      mutated: false
    };
  }

  if (lower.includes('summary') || lower.includes('plan') || lower.includes('itinerary')) {
    return {
      reply: `Your trip "${trip.title}" (${trip.startDate} to ${trip.endDate}) has ${trip.destinations.length} pinned destination(s), ${trip.itinerary.length} planned activities, and ${trip.documents.length} saved document(s).`,
      mutated: false
    };
  }

  return {
    reply: `Try typing: "Add Rooftop Dinner for 1200 on Day 2", "How is my budget?", "Give me packing tips", or "Trip summary".`,
    mutated: false
  };
}

module.exports = { handleChatMessage };