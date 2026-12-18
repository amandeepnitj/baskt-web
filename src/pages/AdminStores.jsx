import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export default function AdminStores() {
    const [stores, setStores] = useState(null);
    const [page, setPage] = useState(0);
    const [error, setError] = useState("");
    const [verifying, setVerifying] = useState(null);

    async function load(p = 0) {
        try {
            const data = await apiFetch(`/api/admin/stores?page=${p}&size=20`);
            setStores(data);
            setPage(p);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => { load(0); }, []);

    async function verify(id) {
        setVerifying(id);
        setError("");
        try {
            await apiFetch(`/api/admin/stores/${id}/verify`, { method: "PATCH" });
            await load(page); // refresh list; verified stores drop out of the unverified list
        } catch (err) {
            setError(err.message);
        } finally {
            setVerifying(null);
        }
    }

    return (
        <div className="page">
            <h2>Pending stores</h2>
            {error && <p className="error">{error}</p>}

            {stores && stores.content.length === 0 && (
                <p className="muted">No stores waiting for verification.</p>
            )}

            {stores && stores.content.length > 0 && (
                <>
                    <div className="list">
                        {stores.content.map(s => (
                            <div className="card row" key={s.id}>
                                <div className="grow">
                                    <strong>{s.name}</strong>
                                    <div className="muted">{s.address} · {s.phone}</div>
                                    <div className="muted">lat {s.latitude}, lng {s.longitude}</div>
                                </div>
                                <button className="primary" disabled={verifying === s.id}
                                        onClick={() => verify(s.id)}>
                                    {verifying === s.id ? "Verifying…" : "Verify"}
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="row pager">
                        <button className="secondary" disabled={page === 0}
                                onClick={() => load(page - 1)}>Previous</button>
                        <span className="muted">Page {page + 1} of {stores.totalPages || 1}</span>
                        <button className="secondary" disabled={page + 1 >= stores.totalPages}
                                onClick={() => load(page + 1)}>Next</button>
                    </div>
                </>
            )}
        </div>
    );
}