// src/pages/Profile.jsx
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  const stats = [
    { label: "Libros Gestionados", value: "0", icon: "📚" },
    { label: "Préstamos", value: "0", icon: "🔄" },
    { label: "Autores", value: "0", icon: "✍️" },
    { label: "Reportes", value: "0", icon: "📊" }
  ];

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Header con Avatar */}
        <div className="profile-header-card">
          <div className="avatar-large">
            {user?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="header-info">
            <h1>{user?.username || 'Administrador'}</h1>
            <p className="user-email">{user?.email}</p>
            <div className="role-badge">{user?.role || 'Administrador'}</div>
          </div>
        </div>

        {/* Tarjetas de Información */}
        <div className="cards-grid">
          {/* Información Personal */}
          <div className="info-card">
            <h3>👤 Información Personal</h3>
            <div className="card-content">
              <div className="detail-item">
                <strong>Usuario:</strong> {user?.username || 'Administrador'}
              </div>
              <div className="detail-item">
                <strong>Email:</strong> {user?.email}
              </div>
              <div className="detail-item">
                <strong>ID:</strong> {user?.id}
              </div>
              <div className="detail-item">
                <strong>Registro:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </div>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="info-card">
            <h3>📈 Estadísticas</h3>
            <div className="stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="stat-item">
                  <div className="stat-icon">{stat.icon}</div>
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Estado del Sistema */}
          <div className="info-card">
            <h3>⚙️ Estado del Sistema</h3>
            <div className="card-content">
              <div className="status-item">
                <div className="status-dot active"></div>
                <span>Cuenta Activa</span>
              </div>
              <div className="status-item">
                <div className="status-dot"></div>
                
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}