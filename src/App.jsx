import { BrowserRouter, Navigate, Route, Routes, Link, useLocation } from "react-router-dom";
import { AuthProvider, useAuth, currentRole } from "./AuthContext";
import Login from "./pages/Login";
import Search from "./pages/Search";
import StoreDetail from "./pages/StoreDetail";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerStore from "./pages/OwnerStore";
import AdminProducts from "./pages/AdminProducts";
import AdminStores from "./pages/AdminStores";

function landingFor(role) {
    if (role === "STORE_OWNER") return "/owner";
    if (role === "ADMIN") return "/admin/products";
    return "/search";
}

function Header() {
    const { token, logout } = useAuth();
    const role = currentRole();
    return (
        <header className="topbar">
            <Link to={landingFor(role)} className="brand">Baskt</Link>
            {token && (
                <div className="topbar-right">
                    {role === "STORE_OWNER" && <Link to="/owner">My stores</Link>}
                    {role === "ADMIN" && (
                        <>
                            <Link to="/admin/products">Products</Link>
                            <Link to="/admin/stores">Verify stores</Link>
                        </>
                    )}
                    {(role === "CUSTOMER" || role === "ADMIN") && <Link to="/search">Search</Link>}
                    <button className="link" onClick={logout}>Sign out</button>
                </div>
            )}
        </header>
    );
}

function Protected({ children }) {
    const { token } = useAuth();
    const loc = useLocation();
    if (!token) return <Navigate to="/login" state={{ from: loc }} replace />;
    return children;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Header />
                <main className="container">
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/search" element={<Protected><Search /></Protected>} />
                        <Route path="/stores/:storeId" element={<Protected><StoreDetail /></Protected>} />
                        <Route path="/owner" element={<Protected><OwnerDashboard /></Protected>} />
                        <Route path="/owner/stores/:storeId" element={<Protected><OwnerStore /></Protected>} />
                        <Route path="/admin/products" element={<Protected><AdminProducts /></Protected>} />
                        <Route path="*" element={<Navigate to="/search" replace />} />
                        <Route path="/admin/stores" element={<Protected><AdminStores /></Protected>} />
                    </Routes>
                </main>
            </BrowserRouter>
        </AuthProvider>
    );
}