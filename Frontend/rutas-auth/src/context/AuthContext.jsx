// src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const setAuthToken = token => {
  if (token) {
    axios.defaults.headers.common['x-auth-token'] = token;
    localStorage.setItem('token', token);
  } else {
    delete axios.defaults.headers.common['x-auth-token'];
    localStorage.removeItem('token');
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decodedToken = jwtDecode(token);
          if (decodedToken.exp * 1000 < Date.now()) {
            console.log('Token expirado');
            setAuthToken(null);
            setUser(null);
            setIsAuthenticated(false);
          } else {
            setAuthToken(token);
            const res = await axios.get('http://localhost:5000/api/auth');
            setUser(res.data);
            setIsAuthenticated(true);
            console.log('Usuario cargado desde token:', res.data);
          }
        } catch (error) {
          console.error('Error cargando usuario:', error);
          setAuthToken(null);
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const register = async (formData) => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      const { token } = res.data;
      setAuthToken(token);
      const userRes = await axios.get('http://localhost:5000/api/auth');
      setUser(userRes.data);
      setIsAuthenticated(true);
      setError('');
      console.log('Registro exitoso:', userRes.data);
      return { success: true };
    } catch (err) {
      console.error('Error en registro:', err);
      const errorMessage = err.response?.data?.message || 'Error en el registro';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const login = async (formData) => {
    try {
      setLoading(true);
      setError('');
      console.log('Iniciando login con:', formData);
      
      const res = await axios.post('http://localhost:5000/api/auth/login', formData);
      console.log('Respuesta del login:', res.data);
      
      const { token } = res.data;
      setAuthToken(token);
      
      const userRes = await axios.get('http://localhost:5000/api/auth');
      console.log('Usuario obtenido:', userRes.data);
      
      setUser(userRes.data);
      setIsAuthenticated(true);
      setError('');
      console.log('Login exitoso, usuario autenticado');
      return { success: true };
    } catch (err) {
      console.error('Error en login:', err);
      setAuthToken(null);
      setUser(null);
      setIsAuthenticated(false);
      const errorMessage = err.response?.data?.message || 'Error al iniciar sesión';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('Cerrando sesión');
    setAuthToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setError('');
    setSuccess('');
  };

  const updateUser = async (updatedData) => {
    try {
      setLoading(true);
      setError('');
      const updatedUser = { ...user, ...updatedData };
      setUser(updatedUser);
      setSuccess('Información actualizada correctamente');
      return updatedUser;
    } catch (err) {
      setError('Error al actualizar la información del usuario');
      throw err;
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  // Eliminamos las funciones de reset password por ahora para simplificar
  const requestPasswordReset = async (email) => {
    setError('Función no disponible temporalmente');
  };

  const resetPassword = async (email, code, newPassword) => {
    setError('Función no disponible temporalmente');
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    success,
    register,
    login,
    logout,
    updateUser,
    clearMessages,
    requestPasswordReset,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};