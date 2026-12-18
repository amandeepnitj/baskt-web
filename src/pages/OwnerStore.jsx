import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../api";

export default function OwnerStore() {
    const { storeId } = useParams();
    const [store, setStore] = useState(null);
    const [items, setItems] = useState(null);
    const [page, setPage] = useState(0);
    const [error, setError] = useState("");
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState(null);
    const [editing, setEditing] = useState(null); // item being edited
    const [editError, setEditError] = useState("");

    async function loadInventory(p = 0) {
        try {
            const data = await apiFetch(`/api/stores/${storeId}/inventory?page=${p}&size=20`);
            setItems(data); setPage(p);
        } catch (err) { setError(err.message); }
    }

    useEffect(() => {
        apiFetch(`/api/stores/${storeId}`).then(setStore).catch(e => setError(e.message));
        loadInventory(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storeId]);

    async function uploadCsv(e) {
        e.preventDefault();
        if (!file) return;
        setUploading(true); setUploadMsg(null); setError("");
        try {
            const fd = new FormData();
            fd.append("file", file);
            const job = await apiFetch(`/api/stores/${storeId}/inventory/upload`, {
                method: "POST", body: fd,
            });
            setUploadMsg({ ok: true, text: `Upload complete — ${job.successRows} rows applied` });
            await loadInventory(0);
        } catch (err) {
            setUploadMsg({ ok: false, text: err.message });
        } finally {
            setUploading(false);
            setFile(null);
        }
    }

    async function saveEdit(e) {
        e.preventDefault();
        setEditError("");
        try {
            await apiFetch(`/api/stores/${storeId}/inventory/${editing.productId}`, {
                method: "PUT",
                body: {
                    price: editing.price,
                    inStock: editing.inStock,
                    version: editing.version,
                },
            });
            setEditing(null);
            await loadInventory(page);
        } catch (err) {
            if (err.status === 409) {
                setEditError("Someone else changed this item. Reloading…");
                setEditing(null);
                await loadInventory(page);
            } else {
                setEditError(err.message);
            }
        }
    }

    return (
        <div className="page">
            <Link to="/owner">← My stores</Link>
            {store && (
                <>
                    <h2>{store.name}</h2>
                    <p className="muted">{store.address}</p>
                </>
            )}
            {error && <p className="error">{error}</p>}

            <form className="card" onSubmit={uploadCsv}>
                <h3>Bulk upload (CSV)</h3>
                <p className="muted">Header: productId,price,inStock</p>
                <div className="row">
                    <input type="file" accept=".csv,text/csv" onChange={e => setFile(e.target.files[0])} />
                    <button className="primary" disabled={!file || uploading}>
                        {uploading ? "Uploading…" : "Upload"}
                    </button>
                </div>
                {uploadMsg && (
                    <p className={uploadMsg.ok ? "success" : "error"}>{uploadMsg.text}</p>
                )}
            </form>

            <h3>Inventory</h3>
            {items && (
                <>
                    <div className="list">
                        {items.content.map(i => (
                            <div className="card row" key={i.productId}>
                                {editing?.productId === i.productId ? (
                                    <form className="grow row" onSubmit={saveEdit}>
                                        <div className="grow">
                                            <strong>{i.productName}</strong>
                                            <div className="row">
                                                <label>Price <input value={editing.price}
                                                                    onChange={e => setEditing({ ...editing, price: e.target.value })} size="8" /></label>
                                                <label className="row">
                                                    <input type="checkbox" checked={editing.inStock}
                                                           onChange={e => setEditing({ ...editing, inStock: e.target.checked })} /> In stock
                                                </label>
                                            </div>
                                        </div>
                                        <button className="primary">Save</button>
                                        <button type="button" className="secondary" onClick={() => { setEditing(null); setEditError(""); }}>Cancel</button>
                                    </form>
                                ) : (
                                    <>
                                        <div className="grow">
                                            <strong>{i.productName}</strong>
                                            <div className="muted">${Number(i.price).toFixed(2)} · {i.inStock ? "In stock" : "Out of stock"} · v{i.version}</div>
                                        </div>
                                        <button className="secondary"
                                                onClick={() => { setEditing({ ...i }); setEditError(""); }}>Edit</button>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                    {editError && <p className="error">{editError}</p>}
                    <div className="row pager">
                        <button className="secondary" disabled={page === 0} onClick={() => loadInventory(page - 1)}>Previous</button>
                        <span className="muted">Page {page + 1} of {items.totalPages || 1}</span>
                        <button className="secondary" disabled={page + 1 >= items.totalPages} onClick={() => loadInventory(page + 1)}>Next</button>
                    </div>
                </>
            )}
        </div>
    );
}