import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export const Navbar = () => {
  const context = useContext(CartContext);
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const cart = context?.cart || [];
  const getTotal = context?.getTotal;
  const getItemCount = context?.getItemCount;

  const totalItems = typeof getItemCount === 'function'
    ? getItemCount()
    : cart.reduce((acc, item) => acc + (item.quantity || 1), 0);

  const calculateTotal = () => {
    if (typeof getTotal === 'function') {
      const totalFromContext = getTotal();
      if (totalFromContext !== undefined && totalFromContext !== null) {
        return totalFromContext;
      }
    }
    return cart.reduce((acc, item) => {
      const price = item.isOffer && item.offerPrice !== undefined && item.offerPrice !== null
        ? item.offerPrice
        : (item.price || 0);
      return acc + (price * (item.quantity || 1));
    }, 0);
  };

  const totalPrice = calculateTotal();

  const isAdmin =
    auth?.isAdmin ||
    auth?.user?.role === 'ROLE_ADMIN' ||
    auth?.user?.role === 'ADMIN';

  const displayName =
    auth?.user?.name ||
    auth?.user?.nombre ||
    auth?.user?.email?.split('@')[0] ||
    'Usuario';

  const handleLogout = () => {
    if (auth?.logout) auth.logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark py-3 border-bottom border-secondary">
      <div className="container">
        <Link className="navbar-brand fw-bold fs-4 text-warning d-flex align-items-center gap-2" to="/">
          <i className="bi bi-controller"></i> GameStore
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
            <li className="nav-item">
              <NavLink
                className={({ isActive }) => `nav-link ${isActive ? 'active text-warning fw-bold' : ''}`}
                end
                to="/"
              >
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className={({ isActive }) => `nav-link ${isActive ? 'active text-warning fw-bold' : ''}`}
                to="/categorias"
              >
                Categorías
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className={({ isActive }) => `nav-link ${isActive ? 'active text-warning fw-bold' : ''}`}
                to="/ofertas"
              >
                Ofertas
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {(!auth?.user || isAdmin) && (
              <Link to="/admin" className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-1">
                <i className="bi bi-speedometer2"></i> Admin Panel
              </Link>
            )}

            {auth?.user ? (
              <div className="d-flex align-items-center gap-2">
                <span className="text-warning small fw-semibold">
                  <i className="bi bi-person-circle me-1"></i>{displayName}
                </span>
                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">
                  Salir
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn btn-outline-warning btn-sm fw-semibold">
                <i className="bi bi-person-fill me-1"></i> Ingresar
              </Link>
            )}

            <Link
              to="/carrito"
              className="btn btn-purple-gamestore btn-sm fw-bold position-relative d-flex align-items-center gap-2"
            >
              <i className="bi bi-cart-fill"></i> Carrito
              <span className="badge bg-warning text-dark">
                ${totalPrice.toLocaleString('cl-CL')}
              </span>
              {totalItems > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;