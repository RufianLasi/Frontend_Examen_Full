import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};

    if (isRegister) {
      if (!name.trim()) {
        errors.name = "El nombre completo es obligatorio.";
      } else if (name.trim().length < 3) {
        errors.name = "El nombre debe tener al menos 3 caracteres.";
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      errors.email = "El correo electrónico es obligatorio.";
    } else if (!emailRegex.test(email.trim())) {
      errors.email = "Ingresa un correo electrónico válido (ej. usuario@gamestore.cl).";
    }

    if (!password) {
      errors.password = "La contraseña es obligatoria.";
    } else if (password.length < 6) {
      errors.password = "La contraseña debe tener al menos 6 caracteres.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      let data;
      if (isRegister) {
        data = await register(name.trim(), email.trim(), password);
      } else {
        data = await login(email.trim(), password);
      }
      const userRole = data.user?.role || data.role;
      navigate(userRole === "ROLE_ADMIN" || userRole === "ADMIN" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setIsRegister(false);
    setEmail(demoEmail);
    setPassword(demoPass);
    setFieldErrors({});
    setError("");
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setFieldErrors({});
    setError("");
  };

  return (
    <main className="container py-5">
      <section
        aria-labelledby="login-heading"
        className="card p-4 border-0 shadow-lg mx-auto"
        style={{ maxWidth: "460px", backgroundColor: "#171226" }}
      >
        <h1 id="login-heading" className="h4 fw-bold text-center text-warning mb-4">
          <i className="bi bi-person-lock me-2"></i>
          {isRegister ? "Crear Cuenta" : "Iniciar Sesión"}
        </h1>

        {error && (
          <div className="alert alert-danger py-2 small fw-semibold" role="alert">
            <i className="bi bi-exclamation-circle me-2"></i>{error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className="mb-3">
              <label htmlFor="loginName" className="form-label">Nombre Completo</label>
              <input
                id="loginName"
                type="text"
                autoComplete="name"
                className={`form-control ${fieldErrors.name ? "is-invalid" : ""}`}
                placeholder="Ej. Ignacio Rojas"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: "" });
                }}
                required
              />
              {fieldErrors.name && (
                <div className="invalid-feedback">{fieldErrors.name}</div>
              )}
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="loginEmail" className="form-label">Correo Electrónico</label>
            <input
              id="loginEmail"
              type="email"
              autoComplete="email"
              className={`form-control ${fieldErrors.email ? "is-invalid" : ""}`}
              placeholder="usuario@gamestore.cl"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: "" });
              }}
              required
            />
            {fieldErrors.email && (
              <div className="invalid-feedback">{fieldErrors.email}</div>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="loginPassword" className="form-label">Contraseña</label>
            <input
              id="loginPassword"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={`form-control ${fieldErrors.password ? "is-invalid" : ""}`}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: "" });
              }}
              required
            />
            {fieldErrors.password && (
              <div className="invalid-feedback">{fieldErrors.password}</div>
            )}
          </div>

          <button type="submit" className="btn btn-purple-gamestore w-100 fw-bold" disabled={loading}>
            {loading ? "Procesando..." : isRegister ? "Registrarse" : "Entrar"}
          </button>
        </form>

        <div className="text-center mt-3">
          <button
            type="button"
            className="btn btn-link text-warning text-decoration-none small"
            onClick={toggleMode}
          >
            {isRegister ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate aquí"}
          </button>
        </div>

        <hr className="border-secondary my-3" />
        <div className="text-center">
          <small className="text-muted d-block mb-2">Accesos rápidos de prueba:</small>
          <div className="d-flex justify-content-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-warning"
              onClick={() => fillDemo("admin@gamestore.cl", "admin123")}
            >
              Demo Admin
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-info"
              onClick={() => fillDemo("cliente@gamestore.cl", "cliente123")}
            >
              Demo Cliente
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;