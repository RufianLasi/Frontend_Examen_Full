# Manual de Usuario — GameStore
**Asignatura:** Desarrollo Fullstack II (DSY1104)  
**Evaluación:** Evaluación Parcial N° 3  
**Plataforma:** Aplicación Web E-Commerce de Videojuegos (React + Spring Boot + MySQL)

---

## 1. Introducción y Requisitos de Acceso
**GameStore** es una plataforma web de comercio electrónico especializada en videojuegos digitales y físicos, con gestión de catálogo en tiempo real, carrito de compras, historial de pedidos y panel de administración protegido por roles.

### Requisitos del Sistema
- **Navegador Web:** Google Chrome, Microsoft Edge, Mozilla Firefox o Safari actualizado.
- **URL de Acceso Frontend:** `http://localhost:5173`
- **URL de Documentación API (Swagger):** `http://localhost:8080/swagger-ui/index.html`

### Cuentas de Prueba Preconfiguradas
- **Administrador (`ROLE_ADMIN`):**
  - **Correo:** `admin@gamestore.cl`
  - **Contraseña:** `admin123`
- **Cliente (`ROLE_USER`):** Puedes registrar una cuenta nueva directamente desde la opción **Registrarse** en la barra de navegación.
- **Accesos rápidos de prueba:** En la pantalla de **Iniciar Sesión** se encuentran disponibles los botones **Demo Admin** y **Demo Cliente** para autocompletar credenciales de prueba de forma inmediata.

---

## 2. Navegación Pública (Visitantes)
Cualquier usuario que ingrese a la plataforma puede explorar el catálogo sin necesidad de iniciar sesión:

1. **Página de Inicio y Catálogo:**
   - Visualiza todos los videojuegos disponibles cargados desde la base de datos MySQL (`GET /api/games`).
   - Cada tarjeta muestra la imagen de portada, título, plataforma, categoría, precio normal y precio en oferta (si el juego tiene activa la etiqueta de oferta).
   - Permite filtrar videojuegos por categoría, plataforma o buscar por título.
2. **Detalle de Videojuego:**
   - Al hacer clic sobre un videojuego, se despliega su ficha completa con descripción detallada, stock disponible, plataforma y el botón **Agregar al Carrito**.

---

## 3. Registro e Inicio de Sesión
Para realizar compras o acceder a funciones administrativas, el usuario debe autenticarse mediante **JWT (JSON Web Token)**:

1. **Registro de Nuevo Cliente:**
   - Haz clic en **Registrarse** en la barra superior.
   - Completa los campos **Nombre**, **Correo electrónico** y **Contraseña**.
   - Al confirmar, el sistema crea la cuenta con rol `ROLE_USER` e inicia sesión automáticamente.
2. **Inicio de Sesión:**
   - Haz clic en **Iniciar Sesión**, ingresa tu correo y contraseña (o utiliza los botones de acceso rápido **Demo Admin** / **Demo Cliente**), y presiona **Entrar**.
   - La sesión permanece activa incluso al recargar el navegador. Para salir, presiona **Cerrar Sesión** en la barra de navegación.

---

## 4. Carrito de Compras y Proceso de Compra (Cliente)
Los usuarios autenticados pueden gestionar sus compras de forma sencilla:

1. **Agregar al Carrito:**
   - Desde el catálogo o el detalle de un juego, presiona **Agregar al Carrito**.
   - El ícono del carrito en la barra superior actualiza automáticamente la cantidad de artículos seleccionados.
2. **Revisar Carrito:**
   - Ingresa a la vista **Carrito** para aumentar/disminuir cantidades, eliminar videojuegos o revisar el subtotal calculado (aplicando automáticamente precios de oferta cuando correspondan).
3. **Finalizar Compra (Checkout):**
   - Presiona **Finalizar Compra** para confirmar el pedido.
   - El sistema envía la orden al servidor (`POST /api/orders`), valida los precios vigentes en MySQL, genera un código único de orden (ej. `ORD-XXXXXXXX`) y vacía el carrito.
4. **Historial de Órdenes (Perfil):**
   - Accede a tu **Perfil** para consultar todas tus compras realizadas (`GET /api/orders/me`), visualizando código de orden, fecha, videojuegos adquiridos, cantidades, precios unitarios y monto total pagado.

---

## 5. Panel de Administración (`ROLE_ADMIN`)
Los usuarios con rol **Administrador** visualizan el enlace **Admin** (`/admin`) en la barra de navegación, desde donde supervisan indicadores clave (**Total Productos**, **Stock Crítico** y **Órdenes Realizadas**) y controlan el inventario completo de la tienda:

1. **Crear Nuevo Videojuego (`POST /api/games`):**
   - Completa el formulario **Agregar Nuevo Producto** con los datos del juego: **Título del Juego**, **Plataforma**, **Precio ($)**, **Stock**, **Categoría**, **URL de la Imagen** y el interruptor **¿Está en Oferta?** (junto con su precio oferta si aplica).
   - Presiona **Agregar Producto** para publicarlo inmediatamente en el catálogo.
2. **Editar Videojuego Existente (`PUT /api/games/{id}`):**
   - Selecciona el ícono de **Editar** (lápiz) en la columna **Acciones** de la tabla **Inventario de Productos**, modifica su precio, stock o estado de oferta y guarda los cambios.
3. **Eliminar Videojuego (`DELETE /api/games/{id}`):**
   - Presiona el ícono de **Eliminar** (basurero) en la fila correspondiente para remover el videojuego del catálogo y de la base de datos MySQL.
4. **Supervisión de Órdenes (`GET /api/orders`):**
   - Permite visualizar el contador y el listado general de órdenes registradas por los clientes de la tienda.

---

## 6. Solución de Problemas Frecuentes

| Problema | Causa Probable | Solución |
| :--- | :--- | :--- |
| No cargan los videojuegos en el catálogo | El servidor Backend (Spring Boot) o MySQL no está iniciado. | Verifica que MySQL esté activo en el puerto `3306` y que el backend esté corriendo en `http://localhost:8080`. |
| Error `403 Forbidden` al intentar crear o editar un juego | Sesión expirada o usuario sin permisos de administrador. | Cierra sesión e inicia sesión nuevamente con `admin@gamestore.cl`. |
| No aparece el enlace **Admin** en el menú | Ingresaste con una cuenta de cliente (`ROLE_USER`). | Inicia sesión con una cuenta que posea el rol `ROLE_ADMIN`. |
