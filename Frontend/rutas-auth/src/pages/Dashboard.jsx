// src/pages/Dashboard.jsx
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalLibros: 0,
    totalAutores: 0,
    totalUsuarios: 0,
    prestamosActivos: 0,
    prestamosRetrasados: 0,
    devolucionesHoy: 0,
    librosDisponibles: 0,
    multasPendientes: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Cargar todas las estadísticas en paralelo
      const [librosRes, autoresRes, usuariosRes, prestamosRes, devolucionesRes] = await Promise.all([
        axios.get(`${API_URL}/books`),
        axios.get(`${API_URL}/authors`),
        axios.get(`${API_URL}/users`, { headers }),
        axios.get(`${API_URL}/prestamos`),
        axios.get(`${API_URL}/devoluciones`, { headers })
      ]);

      const libros = librosRes.data;
      const prestamos = prestamosRes.data;
      const devoluciones = devolucionesRes.data.devoluciones || [];

      // Calcular estadísticas
      const prestamosActivos = prestamos.filter(p => p.estado === 'en_prestamo' || p.estado === 'retrasado').length;
      const prestamosRetrasados = prestamos.filter(p => p.estado === 'retrasado').length;
      const librosDisponibles = libros.filter(l => l.disponibilidad).length;
      
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const devolucionesHoy = devoluciones.filter(d => {
        const fechaDev = new Date(d.fechaDevolucion);
        fechaDev.setHours(0, 0, 0, 0);
        return fechaDev.getTime() === hoy.getTime();
      }).length;

      const multasPendientes = devoluciones.filter(d => d.multaCalculada > 0 && !d.multaPagada).length;

      setStats({
        totalLibros: libros.length,
        totalAutores: autoresRes.data.length,
        totalUsuarios: usuariosRes.data.length,
        prestamosActivos,
        prestamosRetrasados,
        devolucionesHoy,
        librosDisponibles,
        multasPendientes
      });

      // Actividad reciente (últimos 5 préstamos)
      const actividad = prestamos
        .sort((a, b) => new Date(b.fechaPrestamo) - new Date(a.fechaPrestamo))
        .slice(0, 5)
        .map(p => ({
          tipo: 'préstamo',
          descripcion: `${p.usuario?.nombre} ${p.usuario?.apellido} - ${p.libro?.titulo}`,
          fecha: p.fechaPrestamo,
          estado: p.estado
        }));

      setRecentActivity(actividad);

    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container dashboard">
        <div className="loading-spinner">
          <p>Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="auth-title">Dashboard</h1>
          <p className="auth-subtitle">Bienvenido, <strong>{user?.username}</strong></p>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary">
          Cerrar sesión
        </button>
      </div>

      {/* Estadísticas principales */}
      <div className="stats-grid">
        <div className="stat-card stat-primary">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <span className="stat-number">{stats.totalLibros}</span>
            <span className="stat-label">Total Libros</span>
          </div>
        </div>

        <div className="stat-card stat-success">
          <div className="stat-icon">✓</div>
          <div className="stat-content">
            <span className="stat-number">{stats.librosDisponibles}</span>
            <span className="stat-label">Disponibles</span>
          </div>
        </div>

        <div className="stat-card stat-info">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-number">{stats.totalAutores}</span>
            <span className="stat-label">Autores</span>
          </div>
        </div>

        <div className="stat-card stat-warning">
          <div className="stat-icon">📖</div>
          <div className="stat-content">
            <span className="stat-number">{stats.prestamosActivos}</span>
            <span className="stat-label">Préstamos Activos</span>
          </div>
        </div>

        <div className="stat-card stat-danger">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <span className="stat-number">{stats.prestamosRetrasados}</span>
            <span className="stat-label">Retrasados</span>
          </div>
        </div>

        <div className="stat-card stat-secondary">
          <div className="stat-icon">↩️</div>
          <div className="stat-content">
            <span className="stat-number">{stats.devolucionesHoy}</span>
            <span className="stat-label">Devoluciones Hoy</span>
          </div>
        </div>

        <div className="stat-card stat-info">
          <div className="stat-icon">👤</div>
          <div className="stat-content">
            <span className="stat-number">{stats.totalUsuarios}</span>
            <span className="stat-label">Usuarios</span>
          </div>
        </div>

        <div className="stat-card stat-warning">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <span className="stat-number">{stats.multasPendientes}</span>
            <span className="stat-label">Multas Pendientes</span>
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="dashboard-section">
        <h2>Accesos Rápidos</h2>
        <div className="quick-actions">
          <button 
            onClick={() => navigate('/libros')} 
            className="quick-action-card"
          >
            <span className="action-icon">📚</span>
            <span className="action-label">Gestionar Libros</span>
          </button>

          <button 
            onClick={() => navigate('/autores')} 
            className="quick-action-card"
          >
            <span className="action-icon">✍️</span>
            <span className="action-label">Gestionar Autores</span>
          </button>

          <button 
            onClick={() => navigate('/prestamos')} 
            className="quick-action-card"
          >
            <span className="action-icon">📖</span>
            <span className="action-label">Nuevo Préstamo</span>
          </button>

          <button 
            onClick={() => navigate('/devoluciones')} 
            className="quick-action-card"
          >
            <span className="action-icon">↩️</span>
            <span className="action-label">Registrar Devolución</span>
          </button>

          <button 
            onClick={() => navigate('/user')} 
            className="quick-action-card"
          >
            <span className="action-icon">👥</span>
            <span className="action-label">Gestionar Usuarios</span>
          </button>

          <button 
            onClick={() => navigate('/profile')} 
            className="quick-action-card"
          >
            <span className="action-icon">⚙️</span>
            <span className="action-label">Mi Perfil</span>
          </button>
        </div>
      </div>

      {/* Actividad reciente */}
      <div className="dashboard-section">
        <h2>Actividad Reciente</h2>
        <div className="activity-list">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-icon">
                  {activity.tipo === 'préstamo' ? '📖' : '↩️'}
                </div>
                <div className="activity-content">
                  <p className="activity-description">{activity.descripcion}</p>
                  <small className="activity-date">{formatearFecha(activity.fecha)}</small>
                </div>
                <span className={`activity-status estado-${activity.estado}`}>
                  {activity.estado}
                </span>
              </div>
            ))
          ) : (
            <p className="no-activity">No hay actividad reciente</p>
          )}
        </div>
      </div>

      {/* Información del usuario */}
      <div className="dashboard-section">
        <div className="dashboard-card">
          <h2>Información de la Sesión</h2>
          <div className="user-info-grid">
            <div className="info-item">
              <span className="info-label">Usuario:</span>
              <span className="info-value">{user?.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Registrado desde:</span>
              <span className="info-value">
                {new Date(user?.createdAt).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;