import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../api";

export default function StoreDetail() {
    const { storeId } = useParams();
    const [store, setStore] = useState(null);
    const [items, setItems] = useState(null);
    const [page, setPage] = useState(0);
    const [error, setError] = useState("");
    const [waLoading, setWaLoading] = useState(false);

    // inquiry form state
    const [showInquiry, setShowInquiry] = useState(false);
    const [inquiryItems, setInquiryItems] = useState("");
    const [inquiryMsg, setInquiryMsg] = useState(null);
    const [sending, setSending] = useState(false);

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

    async function openWhatsApp() {
        setWaLoading(true);
        try {
            const data = await apiFetch(`/api/stores/${storeId}/whatsapp-link`);
            window.open(data.whatsappUrl, "_blank", "noopener");
        } catch (err) { setError(err.message); }
        finally { setWaLoading(false); }
    }

    async function sendInquiry(e) {
        e.preventDefault();
        setSending(true); setInquiryMsg(null);
        try {
            await apiFetch("/api/inquiries", {
                method: "POST",
                body: {
                    storeId: Number(storeId),
                    items: inquiryItems.trim(),
                    idempotencyKey: crypto.randomUUID(),
                },
            });
            setInquiryMsg({ ok: true, text: "Inquiry sent to the store owner." });
            setInquiryItems("");
        } catch (err) {
            setInquiryMsg({ ok: false, text: err.message });
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="page">
            <Link to="/search">← Back to search</Link>
            {error && <p className="error">{error}</p>}

            {store && (
                <div className="card">
                    <div className="result-head">
                        <h2>{store.name}</h2>
                        {store.verified && <span className="badge ok">✓ Verified</span>}
                    </div>
                    <p className="muted">{store.address} · {store.phone}</p>
                    <div className="actions">
                        <button className="whatsapp" disabled={waLoading} onClick={openWhatsApp}>
                            {waLoading ? "Opening…" : "WhatsApp"}
                        </button>
                        <button className="secondary" onClick={() => setShowInquiry(v => !v)}>
                            {showInquiry ? "Cancel inquiry" : "Send inquiry"}
                        </button>
                    </div>

                    {showInquiry && (
                        <form className="inquiry-form" onSubmit={sendInquiry}>
                            <label>What do you need?
                                <textarea rows="3" value={inquiryItems}
                                          onChange={e => setInquiryItems(e.target.value)}
                                          placeholder="e.g. 2x Amul Butter 500g, 1x Milk 1L" required />
                            </label>
                            {inquiryMsg && <p className={inquiryMsg.ok ? "success" : "error"}>{inquiryMsg.text}</p>}
                            <button className="primary" disabled={sending}>
                                {sending ? "Sending…" : "Send inquiry"}
                            </button>
                        </form>
                    )}
                </div>
            )}

            <h3>Inventory</h3>
            {items && items.content.length === 0 && <p className="muted">This store hasn't listed any items yet.</p>}
            {items && items.content.length > 0 && (
                <>
                    <div className="list">
                        {items.content.map(i => (
                            <div className="card row" key={i.productId}>
                                <div className="grow">
                                    <strong>{i.productName}{i.unit ? ` · ${i.unit}` : ""}</strong>
                                    <div className="muted">${Number(i.price).toFixed(2)}</div>
                                </div>
                                <span className={i.inStock ? "badge ok" : "badge off"}>
                  {i.inStock ? "In stock" : "Out of stock"}
                </span>
                            </div>
                        ))}
                    </div>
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