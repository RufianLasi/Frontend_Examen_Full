import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { getGames } from '../services/api';

export const Home = () => {
  const [juegos, setJuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtroPlataforma, setFiltroPlataforma] = useState('Todas');
  const [soloOfertas, setSoloOfertas] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    const cargarCatalogo = async () => {
      try {
        setCargando(true);
        const data = await getGames();
        setJuegos(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error('Error al cargar juegos:', err);
        setError('No se pudo conectar con el servidor de GameStore. Intenta más tarde.');
      } finally {
        setCargando(false);
      }
    };

    cargarCatalogo();
  }, []);

  const juegosFiltrados = juegos.filter((juego) => {
    const plataforma = juego.platform || juego.plataforma || '';
    const enOferta = Boolean(juego.isOffer ?? juego.onSale ?? juego.oferta);
    const cumplePlataforma =
      filtroPlataforma === 'Todas' || plataforma === filtroPlataforma;
    const cumpleOferta = !soloOfertas || enOferta;
    return cumplePlataforma && cumpleOferta;
  });

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(precio || 0);
  };

  return (
    <main className="container my-4">
      {/* Encabezado semántico HTML5 con tu paleta morado oscuro y amarillo */}
      <header className="hero-banner p-5 rounded-3 mb-4 text-center shadow border border-warning border-opacity-25">
        <h1 className="display-4 fw-bold text-warning">Bienvenido a GameStore</h1>
        <p className="lead mb-0">
          Los mejores videojuegos físicos y digitales al mejor precio de Chile.
        </p>
      </header>

      {/* Sección multimedia con video embebido */}
      <section aria-labelledby="trailer-destacado" className="mb-5">
        <div className="card p-4 rounded-3 shadow border border-warning border-opacity-25">
          <div className="row align-items-center">
            <div className="col-lg-5 mb-3 mb-lg-0">
              <span className="badge bg-warning text-dark fw-bold mb-2">DESTACADO DEL MES</span>
              <h2 id="trailer-destacado" className="h3 fw-bold text-warning">
                Tráiler Oficial de Lanzamiento
              </h2>
              <p className="opacity-75 mb-0">
                Revisa el avance oficial de nuestros títulos estrella disponibles en catálogo con entrega inmediata.
              </p>
            </div>
            <div className="col-lg-7">
              <div className="ratio ratio-16x9 rounded overflow-hidden shadow">
                <iframe
                  src="https://www.youtube.com/embed/EE-4GvjKcfs"
                  title="Tráiler Oficial Videojuego Destacado"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección de filtros del catálogo */}
      <section aria-label="Filtros del catálogo" className="card p-3 rounded-3 shadow-sm mb-4 border border-warning border-opacity-25">
        <div className="row align-items-center">
          <div className="col-md-6 mb-2 mb-md-0">
            <label htmlFor="selectPlataforma" className="fw-bold text-warning me-2">
              Filtrar por Plataforma:
            </label>
            <select
              id="selectPlataforma"
              className="form-select d-inline-block w-auto"
              value={filtroPlataforma}
              onChange={(e) => setFiltroPlataforma(e.target.value)}
            >
              <option value="Todas">Todas</option>
              <option value="PS5">PlayStation 5</option>
              <option value="Xbox">Xbox Series X|S</option>
              <option value="Switch">Nintendo Switch</option>
              <option value="PC">PC</option>
            </select>
          </div>
          <div className="col-md-6 text-md-end">
            <div className="form-check form-switch d-inline-block">
              <input
                className="form-check-input"
                type="checkbox"
                id="ofertaSwitch"
                checked={soloOfertas}
                onChange={(e) => setSoloOfertas(e.target.checked)}
              />
              <label className="form-check-label fw-bold text-warning" htmlFor="ofertaSwitch">
                Solo mostrar ofertas 🔥
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Estado de carga o error */}
      {cargando && (
        <div className="text-center my-5">
          <div className="spinner-border text-warning" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2">Cargando catálogo desde el servidor...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      )}

      {/* Catálogo de videojuegos con etiquetas <article> */}
      {!cargando && !error && (
        <section aria-label="Listado de videojuegos" className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {juegosFiltrados.map((juego) => {
            const titulo = juego.title || juego.titulo;
            const descripcion = juego.description || juego.descripcion;
            const precioNormal = juego.price ?? juego.precio ?? 0;
            const enOferta = Boolean(juego.isOffer ?? juego.onSale ?? juego.oferta);
            const precioOferta = juego.offerPrice ?? juego.discountPrice;
            const tieneDescuento = enOferta && precioOferta !== undefined && precioOferta !== null;
            const imagen = juego.image || juego.imagen || 'https://via.placeholder.com/300x400?text=Sin+Imagen';
            const plataforma = juego.platform || juego.plataforma;

            return (
              <div className="col" key={juego.id}>
                <article className="card h-100 shadow-sm">
                  <div className="position-relative">
                    <img
                      src={imagen}
                      className="card-img-top"
                      alt={`Portada de ${titulo}`}
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                    {enOferta && (
                      <span className="position-absolute top-0 end-0 badge bg-danger m-2 fs-6">
                        ¡Oferta!
                      </span>
                    )}
                    <span className="position-absolute bottom-0 start-0 badge bg-warning text-dark fw-bold m-2">
                      {plataforma}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title fw-bold">{titulo}</h2>
                    <p className="card-text opacity-75 small flex-grow-1">
                      {descripcion}
                    </p>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <div>
                        {tieneDescuento ? (
                          <>
                            <span className="text-decoration-line-through opacity-50 small me-2">
                              {formatearPrecio(precioNormal)}
                            </span>
                            <span className="fs-5 fw-bold text-warning">
                              {formatearPrecio(precioOferta)}
                            </span>
                          </>
                        ) : (
                          <span className="fs-5 fw-bold text-warning">
                            {formatearPrecio(precioNormal)}
                          </span>
                        )}
                      </div>
                      <span className={`badge ${juego.stock > 0 ? 'bg-info text-dark' : 'bg-secondary'}`}>
                        {juego.stock > 0 ? `Stock: ${juego.stock}` : 'Agotado'}
                      </span>
                    </div>
                  </div>

                  <div className="card-footer bg-transparent border-0 pb-3">
                    <button
                      type="button"
                      className="btn btn-warning text-dark w-100 fw-bold"
                      disabled={juego.stock === 0}
                      onClick={() => addToCart(juego)}
                    >
                      {juego.stock > 0 ? '🛒 Agregar al Carrito' : 'Sin Stock'}
                    </button>
                  </div>
                </article>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
};

export default Home;