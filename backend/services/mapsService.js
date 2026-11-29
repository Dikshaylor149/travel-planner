const axios = require('axios');

const FALLBACK_PLACES = {
  jaipur: { name: 'Hawa Mahal, Jaipur', address: 'Badi Choupad, Jaipur, Rajasthan', rating: 4.6, lat: 26.9239, lng: 75.8267 },
  goa: { name: 'Baga Beach, Goa', address: 'North Goa, Goa, India', rating: 4.5, lat: 15.5553, lng: 73.7517 },
  paris: { name: 'Eiffel Tower, Paris', address: 'Champ de Mars, Paris, France', rating: 4.7, lat: 48.8584, lng: 2.2945 },
  tokyo: { name: 'Shibuya Crossing, Tokyo', address: 'Shibuya City, Tokyo, Japan', rating: 4.8, lat: 35.6595, lng: 139.7004 },
  delhi: { name: 'India Gate, New Delhi', address: 'Kartavya Path, New Delhi', rating: 4.6, lat: 28.6129, lng: 77.2295 }
};

async function searchPlace(query) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (apiKey) {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json`;
      const { data } = await axios.get(url, { params: { query, key: apiKey } });
      if (data.results && data.results.length > 0) {
        const place = data.results[0];
        return {
          name: place.name,
          address: place.formatted_address,
          rating: place.rating || 4.4,
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng
        };
      }
    } catch (err) {
      console.warn('Google Places API failed, using fallback:', err.message);
    }
  }

  const key = Object.keys(FALLBACK_PLACES).find((k) => query.toLowerCase().includes(k));
  if (key) return FALLBACK_PLACES[key];

  return {
    name: query,
    address: `${query}, Landmark Area`,
    rating: 4.5,
    lat: 26.9124 + (Math.random() - 0.5) * 0.08,
    lng: 75.7873 + (Math.random() - 0.5) * 0.08
  };
}

module.exports = { searchPlace };
