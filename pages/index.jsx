import React, { useState } from 'react'
import Head from 'next/head'

export default function Home() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [discounts, setDiscounts] = useState('');
  const [description, setDescription] = useState('');
  const [preferences, setPreferences] = useState({flexibleDates: true, maxStops: 2, cabin: 'economy'});
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function buildAIPrompt() {
    return `Busca la opción más barata para ${passengers} persona(s) desde ${origin} hasta ${destination} ` +
      `con salida el ${departDate}` + (returnDate ? ` y regreso el ${returnDate}` : '') +
      `. Preferencias: flexibleDates=${preferences.flexibleDates}, maxStops=${preferences.maxStops}, cabin=${preferences.cabin}.` +
      (discounts ? ` Tienen estos descuentos: ${discounts}.` : '') +
      (description ? ` Contexto adicional del usuario: ${description}` : '') +
      ' Devuelve: 1) mejor tarifa total y desglose por segmento, 2) alternativas baratas (fechas/escalas/ciudades cercanas), 3) recomendaciones.';
  }

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true); setError(null); setResults(null);
    const payload = { origin, destination, departDate, returnDate, passengers, discounts, description, preferences, ai_prompt: buildAIPrompt() }
    try {
      const res = await fetch('/api/search', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(`Error: ${res.status}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <Head>
        <title>Vuelos Inteligentes — Pablo Leonés S.</title>
        <meta name="description" content="Buscador inteligente de vuelos con IA - Demo" />
      </Head>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Buscador Inteligente de Vuelos</h1>
        <p className="text-sm text-slate-600 mb-4">🌍 <strong>Proyecto creado por Pablo Leonés S.</strong></p>
        <form onSubmit={handleSearch} className="bg-white p-6 rounded-xl shadow space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Origen (IATA o ciudad)" value={origin} onChange={e=>setOrigin(e.target.value)} required className="p-3 border rounded" />
            <input placeholder="Destino (IATA o ciudad)" value={destination} onChange={e=>setDestination(e.target.value)} required className="p-3 border rounded" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <input type="date" value={departDate} onChange={e=>setDepartDate(e.target.value)} required className="p-2 border rounded" />
            <input type="date" value={returnDate} onChange={e=>setReturnDate(e.target.value)} className="p-2 border rounded" />
            <input type="number" min="1" value={passengers} onChange={e=>setPassengers(Number(e.target.value))} className="p-2 border rounded" />
          </div>

          <input placeholder="Descuentos (ej: estudiante)" value={discounts} onChange={e=>setDiscounts(e.target.value)} className="p-3 border rounded" />
          <textarea placeholder="Breve descripción (ej: viaje romántico)" value={description} onChange={e=>setDescription(e.target.value)} className="p-3 border rounded h-24" />

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2"><input type="checkbox" checked={preferences.flexibleDates} onChange={e=>setPreferences({...preferences, flexibleDates: e.target.checked})} /> Fechas flexibles</label>
            <label className="flex items-center gap-2">Máx escalas: <input type="number" min="0" max="3" value={preferences.maxStops} onChange={e=>setPreferences({...preferences, maxStops: Number(e.target.value)})} className="w-20 p-1 border rounded ml-2" /></label>
            <select value={preferences.cabin} onChange={e=>setPreferences({...preferences, cabin: e.target.value})} className="p-1 border rounded">
              <option value="economy">Economy</option>
              <option value="premium">Premium</option>
              <option value="business">Business</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-gradient-to-r from-blue-600 to-indigo-600 text-white">{loading ? 'Buscando...' : 'Buscar el vuelo más barato'}</button>
            {error && <div className="text-red-600">{error}</div>}
          </div>
        </form>

        <section className="mt-6">
          {results && (
            <div className="bg-white p-4 rounded shadow">
              <h2 className="font-semibold">Resultados</h2>
              <pre className="whitespace-pre-wrap text-sm mt-2">{JSON.stringify(results, null, 2)}</pre>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
