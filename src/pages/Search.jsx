import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { Link } from "react-router-dom";

export default function Search() {
    const [q, setQ] = useState("");
    const [lat, setLat] = useState("43.65");
    const [lng, setLng] = useState("-79.38");
    const [radiusKm, setRadiusKm] = useState("5");
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [waLoading, setWaLoading] = useState(null);

    async function runSearch(e) {
        if (e) e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const params = new URLSearchParams({
                q: q.trim(), lat, lng, radiusKm, page: "0", size: "20",
            });
            const data = await apiFetch(`/api/search?${params}`);
            setResults(data);
        } catch (err) {
            setError(err.message);
            setResults(null);
        } finally {
            setLoading(false);
        }
    }

    async function openWhatsApp(storeId) {
        setWaLoading(storeId);
        try {
            const data = await apiFetch(`/api/stores/${storeId}/whatsapp-link`);
            window.open(data.whatsappUrl, "_blank", "noopener");
        } catch (err) {
            setError(err.message);
        } finally {
            setWaLoading(null);
        }
    }


    function useMyLocation() {
        if (!navigator.geolocation) { setError("Geolocation not supported"); return; }
        navigator.geolocation.getCurrentPosition(
            pos => {
                setLat(pos.coords.latitude.toFixed(5));
                setLng(pos.coords.longitude.toFixed(5));
            },
            () => setError("Location unavailable — enter coordinates manually")
        );
    }

    return (
        <div className="page">
            <form className="card search-form" onSubmit={runSearch}>
                <div className="row">
                    <label className="grow">Item
                        <input value={q} onChange={e => setQ(e.target.value)} placeholder="butter, milk, bread" required />
                    </label>
                    <button className="primary" disabled={loading}>{loading ? "Searching…" : "Search"}</button>
                </div>
                <div className="row">
                    <label>Lat <input value={lat} onChange={e => setLat(e.target.value)} size="10" /></label>
                    <label>Lng <input value={lng} onChange={e => setLng(e.target.value)} size="10" /></label>
                    <label>Radius (km) <input value={radiusKm} onChange={e => setRadiusKm(e.target.value)} size="6" /></label>
                    <button type="button" className="secondary" onClick={useMyLocation}>Use my location</button>
                </div>
            </form>

            {error && <p className="error">{error}</p>}
            {loading && <p className="muted">Searching nearby stores…</p>}

            {results && results.content.length === 0 && (
                <p className="muted">No stores found within {results.radiusKm} km. Try a larger radius or a different item.</p>
            )}

            {results && results.content.length > 0 && (
                <>
                    <h2>{results.totalElements} store{results.totalElements === 1 ? "" : "s"} found near you</h2>
                    <div className="list">
                        {results.content.map(r => (
                            <div className="card result" key={`${r.storeId}-${r.productId}`}>
                                <div className="result-head">
                                    <strong>{r.storeName}</strong>
                                    <span className="muted">{r.distanceKm.toFixed(2)} km away</span>
                                </div>
                                <div className="muted">{r.address}</div>
                                <div className="result-body">
                                    <span>{r.productName}{r.unit ? ` · ${r.unit}` : ""}</span>
                                    <span className="price">${Number(r.price).toFixed(2)}</span>
                                    <span className={r.inStock ? "badge ok" : "badge off"}>
                    {r.inStock ? "In stock" : "Out of stock"}
                  </span>
                                </div>
                                {r.stale && <div className="warn">⚠ May be outdated</div>}
                                <div className="actions">
                                    <Link className="secondary button" to={`/stores/${r.storeId}`}>View store</Link>
                                    <button className="whatsapp" disabled={waLoading === r.storeId}
                                            onClick={() => openWhatsApp(r.storeId)}>
                                        {waLoading === r.storeId ? "Opening…" : "WhatsApp"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}