export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = req.body || {};
  if (!body.origin || !body.destination || !body.departDate) return res.status(400).json({ error: 'Faltan campos: origin/destination/departDate' });

  const fakeResponse = {
    best: {
      total: 142.30,
      currency: 'EUR',
      itinerary: [ `${body.origin}->${body.destination}`, `${body.destination}->${body.origin}` ],
      provider: 'MockProvider'
    },
    alternatives: [
      { total: 158.70, note: 'Salida -1 día, 1 escala' },
      { total: 169.90, note: 'Aeropuerto cercano (XZY) - mayor disponibilidad' }
    ],
    ai_explanation: 'Se generaron variaciones en -1/+1 días y se probaron aeropuertos alternativos. Esta respuesta es simulada.'
  }

  await new Promise(r => setTimeout(r, 600));
  res.status(200).json(fakeResponse);
}
