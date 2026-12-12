import React from 'react';
import { useLocation, Link } from 'react-router-dom';

export const PagoExitoso = () => {
  const location = useLocation();
  const order = location.state?.order;
  const customer = location.state?.customer;

  return (
    <div className="container py-5">
      <div className="card mx-auto border-0 shadow p-4 text-center" style={{ maxWidth: '600px', backgroundColor: '#171226' }}>
        <i className="bi bi-check-circle-fill text-success display-1 mb-3"></i>
        <h2 className="fw-bold text-success">¡Pago Realizado con Éxito!</h2>
        <p className="text-light">
          Código de Orden: <strong className="text-warning">{order?.orderCode || 'ORD-2026'}</strong>
        </p>

        {customer && (
          <div className="p-3 rounded text-start my-3 border border-secondary" style={{ backgroundColor: '#211042' }}>
            <h6 className="fw-bold border-bottom border-secondary pb-1 text-warning">Datos del Envío</h6>
            <p className="mb-1 text-white"><strong>Cliente:</strong> {customer.nombre} {customer.apellido}</p>
            <p className="mb-1 text-white"><strong>Correo:</strong> {customer.email}</p>
            <p className="mb-0 text-white"><strong>Dirección:</strong> {customer.direccion}, {customer.comuna}</p>
          </div>
        )}

        <div className="mt-3">
          <Link to="/" className="btn btn-warning fw-bold">
            Volver a la Tienda
          </Link>
        </div>
      </div>
    </div>
  );
};