// All Budget vs. Actual calculations strictly on the server side
function calculateTripBudget(trip) {
  const totalBudget = Number(trip.totalBudget) || 0;
  const itinerary = trip.itinerary || [];

  const totalEstimated = itinerary.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0);
  const totalActual = itinerary.reduce((sum, item) => sum + (Number(item.actualCost) || 0), 0);

  const effectiveSpend = totalActual > 0 ? totalActual : totalEstimated;
  const remaining = totalBudget - effectiveSpend;
  const percentUsed = totalBudget > 0 ? Math.min(Math.round((effectiveSpend / totalBudget) * 100), 100) : 0;
  const rawPercent = totalBudget > 0 ? Math.round((effectiveSpend / totalBudget) * 100) : 0;

  let status = 'on-track';
  if (rawPercent >= 100) status = 'over-budget';
  else if (rawPercent >= 80) status = 'warning';

  return {
    totalBudget,
    totalEstimated,
    totalActual,
    remaining,
    percentUsed,
    rawPercent,
    status
  };
}

module.exports = { calculateTripBudget };