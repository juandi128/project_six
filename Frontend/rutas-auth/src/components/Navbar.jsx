// src/components/Navbar.jsx
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <img src="https://png.pngtree.com/png-clipart/20231010/original/pngtree-3d-silver-greek-letter-psi-language-picture-image_13109618.png" alt="Logo" />
        </Link>
        
        <div className="navbar-nav">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/libros" className="nav-link">Libros</Link>
              <Link to="/autores" className="nav-link">Autores</Link>
              <Link to="/prestamos" className="nav-link">Préstamos</Link>
              <Link to="/devoluciones" className="nav-link">Devoluciones</Link>
              <Link to="/user" className="nav-link">Usuarios</Link>
              <Link to="/profile" className="nav-link">Perfil</Link>
              <button onClick={handleLogout} className="nav-link btn-nav-logout">
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link btn-nav">
                Iniciar sesión
              </Link>
              <Link to="/register" className="nav-link btn-nav-primary">
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;