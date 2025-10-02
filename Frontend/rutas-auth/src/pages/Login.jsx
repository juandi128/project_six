import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaLock, FaSpinner } from 'react-icons/fa';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const { login, isAuthenticated, error, clearMessages, loading, user } = useAuth();
  const navigate = useNavigate();

  const { email, password } = formData;

  // Debug useEffect
  useEffect(() => {
    console.log('🔐 Estado actual del login:');
    console.log('isAuthenticated:', isAuthenticated);
    console.log('user:', user);
    console.log('loading:', loading);
    console.log('error:', error);
  }, [isAuthenticated, user, loading, error]);

  useEffect(() => {
    clearMessages();
  }, [clearMessages]);

  useEffect(() => {
    if (isAuthenticated) {
      console.log('✅ Usuario autenticado, redirigiendo a dashboard...');
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor completa todos los campos');
      return;
    }
    
    console.log('🔄 Enviando formulario de login...');
    const result = await login({ email, password });
    
    if (result.success) {
      console.log('✅ Login exitoso desde el componente');
    } else {
      console.log('❌ Login fallido:', result.error);
    }
  };

  return (
    <div className='login-container'>
      <div className='login-box'>
        <h2>Iniciar Sesión</h2>
        <form onSubmit={onSubmit}>
          <div className='input-group'>
            <FaUser className='icon' />
            <input
              type='email'
              name='email'
              placeholder='Correo Electrónico'
              value={email}
              onChange={onChange}
              required
              disabled={loading}
            />
          </div>
          <div className='input-group'>
            <FaLock className='icon' />
            <input
              type='password'
              name='password'
              placeholder='Contraseña'
              value={password}
              onChange={onChange}
              required
              disabled={loading}
            />
          </div>
          {error && (
            <div className='error-message'>
              <strong>Error:</strong> {error}
            </div>
          )}
          <button 
            type='submit' 
            className='login-btn'
            disabled={loading}
          >
            {loading ? (
              <>
                <FaSpinner className="spinner" />
                Iniciando sesión...
              </>
            ) : (
              'Acceder'
            )}
          </button>
        </form>
        <div className='links'>
          <Link to='/forgot-password'>¿Olvidaste tu contraseña?</Link>
          <Link to='/register'>Crear una cuenta</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;