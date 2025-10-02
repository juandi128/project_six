// src/pages/Devoluciones.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import axios from 'axios';

const Devoluciones = () => {
  const navigate = useNavigate();
  const [prestamosActivos, setPrestamosActivos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    prestamoId: '',
    estadoLibro: 'bueno',
    observaciones: '',
    multaPagada: false
  });

  const API_URL = 'http://localhost:5000/api';

  const estadosLibro = [
    { value: 'bueno', label: 'Buen estado' },
    { value: 'danado_leve', label: 'Daño leve' },
    { value: 'danado_grave', label: 'Daño grave' },
    { value: 'perdido', label: 'Perdido' }
  ];

  const cargarPrestamosActivos = async () => {
    try {
      const response = await axios.get(`${API_URL}/prestamos`);
      const activos = response.data.filter(p => 
        p.estado === 'en_prestamo' || p.estado === 'retrasado'
      );
      setPrestamosActivos(activos);
    } catch (err) {
      console.error('Error al cargar préstamos:', err);
    }
  };

  useEffect(() => {
    cargarPrestamosActivos();
  }, []);

  const handleViewListado = () => {
    navigate("/listdevoluciones");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const registrarDevolucion = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.post(`${API_URL}/devoluciones`, formData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 201) {
        setSuccess('Devolución registrada exitosamente. El libro ahora está disponible.');
        await cargarPrestamosActivos();
        
        // Limpiar formulario
        setFormData({
          prestamoId: '',
          estadoLibro: 'bueno',
          observaciones: '',
          multaPagada: false
        });

        setTimeout(() => {
          setSuccess('');
        }, 3000);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Error al registrar devolución';
      setError(errorMsg);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getPrestamoInfo = () => {
    if (!formData.prestamoId) return null;
    return prestamosActivos.find(p => p._id === formData.prestamoId);
  };

  const prestamoSeleccionado = getPrestamoInfo();

  return (
    <div className="container devoluciones-container">
      <h1>Gestión de Devoluciones</h1>

      <div className="devoluciones-layout">
        {/* Sidebar con botones */}
        <div className="devoluciones-sidebar">
          <div className="sidebar-buttons">
            <button className="btn btn-success">Registrar Devolución</button>
            <button onClick={handleViewListado} className="btn btn-secondary">
              Ver Listado de Devoluciones
            </button>
          </div>
        </div>

        {/* Contenido principal - Formulario de registro */}
        <div className="devoluciones-main-content">
          {error && (
            <div className="alert alert-error mb-3">
              {error}
            </div>
          )}
          
          {success && (
            <div className="alert alert-success mb-3">
              {success}
            </div>
          )}

          <form className="auth-card" onSubmit={registrarDevolucion}>
            <div className="form-group">
              <label htmlFor="prestamoId">Préstamo a devolver *</label>
              <select
                id="prestamoId"
                name="prestamoId"
                value={formData.prestamoId}
                onChange={handleChange}
                required
              >
                <option value="">Seleccione un préstamo</option>
                {prestamosActivos.map(prestamo => (
                  <option key={prestamo._id} value={prestamo._id}>
                    {prestamo.libro?.titulo} - {prestamo.usuario?.nombre} {prestamo.usuario?.apellido} 
                    (Vence: {formatearFecha(prestamo.fechaDevolucion)})
                  </option>
                ))}
              </select>
              {prestamosActivos.length === 0 && (
                <small style={{color: 'orange'}}>No hay préstamos activos para devolver</small>
              )}
            </div>

            {prestamoSeleccionado && (
              <div className="prestamo-info-box">
                <h4>Información del Préstamo</h4>
                <p><strong>Libro:</strong> {prestamoSeleccionado.libro?.titulo}</p>
                <p><strong>Usuario:</strong> {prestamoSeleccionado.usuario?.nombre} {prestamoSeleccionado.usuario?.apellido}</p>
                <p><strong>Fecha Préstamo:</strong> {formatearFecha(prestamoSeleccionado.fechaPrestamo)}</p>
                <p><strong>Fecha Esperada:</strong> {formatearFecha(prestamoSeleccionado.fechaDevolucion)}</p>
                <p><strong>Estado:</strong> <span className={`estado-badge estado-${prestamoSeleccionado.estado}`}>{prestamoSeleccionado.estado}</span></p>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="estadoLibro">Estado del libro al devolver *</label>
              <select
                id="estadoLibro"
                name="estadoLibro"
                value={formData.estadoLibro}
                onChange={handleChange}
                required
              >
                {estadosLibro.map(estado => (
                  <option key={estado.value} value={estado.value}>
                    {estado.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="observaciones">Observaciones</label>
              <textarea
                id="observaciones"
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChange}
                placeholder="Describa el estado del libro, daños, etc."
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="multaPagada" className="checkbox-label">
                <input
                  type="checkbox"
                  id="multaPagada"
                  name="multaPagada"
                  checked={formData.multaPagada}
                  onChange={handleChange}
                />
                {" "}Multa pagada (si aplica)
              </label>
            </div>

            <br />
            <button 
              type="submit" 
              className="btn btn-success"
              disabled={!formData.prestamoId || loading}
            >
              {loading ? 'Registrando...' : 'Registrar Devolución'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Devoluciones;