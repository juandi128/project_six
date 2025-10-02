// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PrivateRoute from "./routes/PrivateRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import User from "./pages/User";
import Autores from "./pages/Autores";
import Libros from "./pages/Libros";
import Prestamos from "./pages/Prestamos";
import ListLibros from "./pages/Listlibros";
import ListPrestamos from "./pages/Listprestamos";
import ListAutores from "./pages/ListAutores";
import ListUsers from "./pages/Listusers"; 
import Devoluciones from "./pages/Devoluciones";
import ListDevoluciones from "./pages/ListDevoluciones";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/user" element={<User />} />
              <Route path="/autores" element={<Autores />} />
              <Route path="/libros" element={<Libros />} />
              <Route path="/prestamos" element={<Prestamos />} />
              <Route path="/listlibros" element={<ListLibros />} />
              <Route path="/listprestamos" element={<ListPrestamos />} />
              <Route path="/listautores" element={<ListAutores />} />
              <Route path="/listusers" element={<ListUsers />} />
              <Route path="/devoluciones" element={<Devoluciones />} />
              <Route path="/listdevoluciones" element={<ListDevoluciones />} />

              <Route path="/dashboard" element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;