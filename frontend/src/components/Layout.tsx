import { Outlet } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import { getToken, clearToken } from "../api";

export default function Layout() {
  const navigate = useNavigate();
  const token = getToken();

  function logout() {
    clearToken();
    navigate("/login");
  }

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          🐴 Horse Racing Alerts
        </Link>
        <nav>
          {token ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button type="button" className="btn-ghost" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/signup">Sign up</Link>
            </>
          )}
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
