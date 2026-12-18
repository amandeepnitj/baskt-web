import { useEffect, useState } from "react";
import { apiFetch } from "../api";

const EMPTY = { name: "", brand: "", category: "", unit: "" };

export default function AdminProducts() {
    const [products, setProducts] = useState(null);
    const [q, setQ] = useState("");
    const [error, setError] = useState("");
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    function load(qq = q) {
        const params = new URLSearchParams({ page: "0", size: "50" });
        if (qq.trim()) params.set("q", qq.trim());
        apiFetch(`/api/products?${params}`).then(setProducts).catch(e => setError(e.message));
    }
    useEffect(() => { load(""); /* eslint-disable-next-line */ }, []);

    async function createProduct(e) {
        e.preventDefault();
        setSaving(true); setFormError("");
        try {
            await apiFetch("/api/products", {
                method: "POST",
                body: {
                    name: form.name,
                    brand: form.brand || null,
                    category: form.category || null,
                    unit: form.unit || null,
                },
            });
            setForm(EMPTY);
            load(q);
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="page">
            <h2>Products</h2>
            {error && <p className="error">{error}</p>}

            <form className="card" onSubmit={createProduct}>
                <h3>Add a product</h3>
                <div className="row">
                    <label className="grow">Name
                        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </label>
                    <label>Brand
                        <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} />
                    </label>
                </div>
                <div className="row">
                    <label>Category
                        <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Dairy, Bakery, …" />
                    </label>
                    <label>Unit
                        <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="500g, 1L, 6 pcs" />
                    </label>
                </div>
                {formError && <p className="error">{formError}</p>}
                <button className="primary" disabled={saving}>{saving ? "Adding…" : "Add product"}</button>
            </form>

            <form className="row" onSubmit={e => { e.preventDefault(); load(q); }}>
                <label className="grow">Filter by name
                    <input value={q} onChange={e => setQ(e.target.value)} placeholder="butter" />
                </label>
                <button className="secondary">Filter</button>
            </form>

            {products && products.content.length === 0 && <p className="muted">No products match.</p>}
            {products && products.content.length > 0 && (
                <div className="list">
                    {products.content.map(p => (
                        <div className="card row" key={p.id}>
                            <div className="grow">
                                <strong>{p.name}</strong>
                                <div className="muted">
                                    {[p.brand, p.category, p.unit].filter(Boolean).join(" · ") || "—"}
                                </div>
                            </div>
                            <code className="id-chip">id {p.id}</code>
                        </div>
                    ))}
                </div>
            )}
            <p className="muted">
                Store owners use these product IDs in their CSV:
                <code>productId,price,inStock</code>.
            </p>
        </div>
    );
}