// src/pages/Home.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [libraryStats, setLibraryStats] = useState({
    totalBooks: 0,
    totalAuthors: 0,
    activeLoans: 0,
    totalUsers: 0,
    pendingReturns: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Aquí se conectaría con la API para obtener los datos reales
    fetchLibraryStats();
    fetchRecentActivity();
  }, []);

  const fetchLibraryStats = async () => {
    try {
      // Ejemplo de llamada a la API - reemplazar con tu endpoint real
      const response = await fetch('http://localhost:5000/api/dashboard/stats');
      const data = await response.json();
      setLibraryStats(data);
    } catch (error) {
      console.error('Error fetching library stats:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      // Ejemplo de llamada a la API - reemplazar con tu endpoint real
      const response = await fetch('http://localhost:5000/api/dashboard/activity');
      const data = await response.json();
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading-spinner">Cargando información del sistema...</div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1>Litelatura Griega</h1>
            <p className="hero-subtitle">
              Plataforma privada para administración integral de bibliotecas académicas e institucionales
            </p>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">{libraryStats.totalBooks}</span>
                <span className="stat-label">Libros Registrados</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{libraryStats.totalAuthors}</span>
                <span className="stat-label">Autores Activos</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{libraryStats.activeLoans}</span>
                <span className="stat-label">Préstamos Activos</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}