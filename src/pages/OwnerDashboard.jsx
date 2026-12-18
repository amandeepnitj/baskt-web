import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api";

const EMPTY = { name: "", phone: "", address: "", latitude: "43.65", longitude: "-79.38" };

export default function OwnerDashboard() {
    const [stores, setStores] = useState(null);
    const [error, setError] = useState("");
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    function loadStores() {
        apiFetch("/api/stores/mine").then(setStores).catch(e => setError(e.message));
    }
    useEffect(() => { loadStores(); }, []);

    async function createStore(e) {
        e.preventDefault();
        setSaving(true); setFormError("");
        try {
            await apiFetch("/api/stores", {
                method: "POST",
                body: {
                    name: form.name,
                    phone: form.phone,
                    address: form.address,
                    latitude: Number(form.latitude),
                    longitude: Number(form.longitude),
                },
            });
            setForm(EMPTY);
            loadStores();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="page">
            <h2>My stores</h2>
            {error && <p className="error">{error}</p>}

            {stores && stores.length === 0 && (
                <p className="muted">You don't have any stores yet. Create one below.</p>
            )}

            <div className="list">
                {stores?.map(s => (
                    <div className="card row" key={s.id}>
                        <div className="grow">
                            <strong>{s.name}</strong>
                            <div className="muted">{s.address}</div>
                            {!s.verified && (
                                <span className="warn">
                  Not verified yet — an admin must verify it before customers can find it.
                </span>
                            )}
                        </div>
                        <Link className="primary button" to={`/owner/stores/${s.id}`}>Manage</Link>
                    </div>
                ))}
            </div>

            <form className="card" onSubmit={createStore}>
                <h3>Create a store</h3>
                <div className="row">
                    <label className="grow">Name
                        <input value={form.name}
                               onChange={e => setForm({ ...form, name: e.target.value })}
                               required />
                    </label>
                    <label>Phone
                        <input value={form.phone}
                               onChange={e => setForm({ ...form, phone: e.target.value })}
                               required placeholder="1234567890" />
                    </label>
                </div>
                <label>Address
                    <input value={form.address}
                           onChange={e => setForm({ ...form, address: e.target.value })}
                           required />
                </label>
                <div className="row">
                    <label>Latitude
                        <input value={form.latitude}
                               onChange={e => setForm({ ...form, latitude: e.target.value })}
                               required />
                    </label>
                    <label>Longitude
                        <input value={form.longitude}
                               onChange={e => setForm({ ...form, longitude: e.target.value })}
                               required />
                    </label>
                </div>
                {formError && <p className="error">{formError}</p>}
                <button className="primary" disabled={saving}>
                    {saving ? "Creating…" : "Create store"}
                </button>
                <p className="muted">
                    Phone: 8–19 chars, digits / + / space / dash only (no parentheses).
                </p>
            </form>
        </div>
    );
}