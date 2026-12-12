# Documento de Integración Fullstack — GameStore
**Asignatura:** Desarrollo Fullstack II (DSY1104)  
**Evaluación:** Evaluación Parcial N° 3  
**Stack Tecnológico:** React + Vite (Frontend) | Spring Boot + Spring Security + JPA (Backend) | MySQL (Base de Datos)

*******************LAS IMAGENTES ESTAN INSERTADAS EN EL DOCUMENTO ENVIADIO POR AVA*******************

## 1. Conexión y Configuración de Base de Datos (MySQL)

El backend de **GameStore** persiste toda la información transaccional y de catálogo en una base de datos relacional **MySQL** llamada `gamestore`.

- **Archivo de configuración:** `src/main/resources/application.properties`.
- **Cadena de conexión JDBC:** `jdbc:mysql://localhost:3306/gamestore?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`.
- **Estrategia de esquema:** Configurado con `spring.jpa.hibernate.ddl-auto=update`, permitiendo que Hibernate sincronice automáticamente las tablas (`users`, `games`, `orders`, `order_items`) con las entidades Java.
- **Carga inicial de datos:** Mediante `DataSeeder.java` (`CommandLineRunner`), al arrancar la aplicación por primera vez se puebla automáticamente el catálogo inicial de videojuegos y se crean cuentas base para pruebas (`admin@gamestore.cl` con rol `ROLE_ADMIN` y usuarios con rol `ROLE_USER`).

 
---

## 2. Modelado de Datos y Entidades JPA

En el paquete `com.gamestore.backend.model` se implementaron las entidades mapeadas con anotaciones de Jakarta Persistence (`@Entity`, `@Table`, `@Id`, `@GeneratedValue`):

1. **`User` (Tabla `users`):** Almacena `id`, `name`, `email` (único), `password` (encriptada con BCrypt) y `role` (`ROLE_USER` o `ROLE_ADMIN`).
2. **`Game` (Tabla `games`):** Almacena `id`, `title`, `platform`, `price` (`Integer`), `offerPrice` (`Integer`), `isOffer` (`Boolean`), `stock` (`Integer`), `category`, `description` e `image`.
3. **`Order` (Tabla `orders`):** Representa una compra realizada. Registra `id`, `orderCode`, `date` (`LocalDateTime`), `customerName`, `customerEmail`, `total` (`Integer`) y mantiene una relación bidireccional **`@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)`** hacia `OrderItem`.
4. **`OrderItem` (Tabla `order_items`):** Detalla cada línea de videojuego dentro de una orden (`id`, `gameId`, `title`, `quantity`, `unitPrice`) vinculada mediante **`@ManyToOne`** a `Order` (`order_id`).

El acceso a datos se gestiona mediante interfaces que extienden `JpaRepository` (`UserRepository`, `GameRepository`, `OrderRepository`) en el paquete `com.gamestore.backend.repository`.

---

## 3. API REST y Documentación con Swagger / OpenAPI

El backend expone una arquitectura RESTful bajo el prefijo `/api`, documentada de forma interactiva con **Springdoc OpenAPI (Swagger UI)** en la ruta `http://localhost:8080/swagger-ui/index.html`, incluyendo soporte de autenticación JWT mediante `@SecurityScheme` y `@SecurityRequirement`.

### Endpoints Principales:

| Controlador | Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `AuthController` | `POST` | `/api/auth/register` | Público | Registra un nuevo cliente (`ROLE_USER`) y retorna su token JWT. |
| `AuthController` | `POST` | `/api/auth/login` | Público | Autentica credenciales y devuelve el token JWT junto con los datos del usuario. |
| `GameController` | `GET` | `/api/games` | Público | Lista el catálogo completo de videojuegos disponibles. |
| `GameController` | `GET` | `/api/games/{id}` | Público | Obtiene el detalle de un videojuego específico por ID. |
| `GameController` | `POST` | `/api/games` | `ROLE_ADMIN` | Crea un nuevo videojuego en el catálogo. |
| `GameController` | `PUT` | `/api/games/{id}` | `ROLE_ADMIN` | Actualiza los datos, precios, ofertas o stock de un videojuego existente. |
| `GameController` | `DELETE` | `/api/games/{id}` | `ROLE_ADMIN` | Elimina un videojuego del catálogo. |
| `OrderController` | `POST` | `/api/orders` | Autenticado | Procesa una nueva orden, valida precios vigentes en BD, calcula el total y guarda la compra. |
| `OrderController` | `GET` | `/api/orders/me` | Autenticado | Retorna el historial de compras del usuario autenticado (`findByCustomerEmail`). |

 
 
 
 

| `OrderController` | `GET` | `/api/orders` | `ROLE_ADMIN` | Lista todas las órdenes registradas en el sistema. |


---

## 4. Seguridad, Autenticación JWT y Control de Roles

La seguridad se implementa sin estado (*Stateless*) utilizando **Spring Security** y **JSON Web Tokens (JWT)** en el paquete `com.gamestore.backend.security`:

- **Encriptación de contraseñas:** Se utiliza `BCryptPasswordEncoder` en `SecurityConfig.java` para almacenar hashes seguros en MySQL.
- **Generación y validación de tokens (`JwtUtil.java`):** Al iniciar sesión o registrarse, el servidor firma un token JWT con el correo del usuario (`subject`), su rol (`claim("role")`) y tiempo de expiración.
- **Filtro de peticiones (`JwtFilter.java`):** Intercepta cada solicitud HTTP entrante (`OncePerRequestFilter`), extrae el encabezado `Authorization: Bearer <token>`, valida la firma y carga el usuario con su autoridad (`ROLE_USER` o `ROLE_ADMIN`) en el `SecurityContextHolder`.
- **Autorización de rutas y CORS (`SecurityConfig.java`):**
  - Permite acceso público a `GET /api/games/**`, `POST /api/auth/**` y `/swagger-ui/**`.
  - Restringe operaciones de escritura (`POST`, `PUT`, `DELETE`) en `/api/games/**` y el listado global `GET /api/orders` exclusivamente a usuarios con autoridad `ROLE_ADMIN`.
  - Permite a usuarios autenticados (`ROLE_USER` y `ROLE_ADMIN`) crear órdenes (`POST /api/orders`) y consultar su propio historial (`GET /api/orders/me`).
  - Habilita CORS para permitir peticiones desde el servidor de desarrollo frontend (`http://localhost:5173`).
---

## 5. Integración Frontend - Backend (React + Vite)

El cliente web fue desarrollado en React con arquitectura modular y comunicación asíncrona hacia la API REST mediante **Axios**:

- **Cliente HTTP centralizado con Axios (`src/services/api.js`):** Configura una instancia de `axios.create` apuntando a `http://localhost:8080/api` e implementa un **interceptor de peticiones** (`api.interceptors.request.use`) que recupera el token JWT desde `localStorage` y adjunta automáticamente la cabecera `Authorization: Bearer <token>` en cada solicitud protegida.
- **Gestión de sesión global (`src/context/AuthContext.jsx`):** Mantiene el estado del usuario autenticado (`user`, `token`) sincronizado con `localStorage`, permitiendo persistencia de sesión al recargar el navegador y cierre de sesión limpio (`logout`).
- **Rutas protegidas (`src/components/ProtectedRoute.jsx`):** Valida si existe una sesión activa y, en el caso del panel de administración (`/admin`), verifica que `user.role === 'ROLE_ADMIN'` antes de renderizar la vista.
- **Flujo CRUD completo y sincronizado:**
  - **Lectura:** El catálogo principal consume `GET /api/games` para mostrar los videojuegos y ofertas dinámicas desde MySQL.
  - **Creación / Edición / Eliminación:** El panel de administración permite a los administradores gestionar videojuegos en tiempo real contra MySQL.
  - **Transacciones de compra:** El carrito de compras envía el pedido a `POST /api/orders` y la vista de perfil consulta `GET /api/orders/me` mostrando el código de orden, detalle de ítems y monto total calculado por el backend.
 
 

---

## 6. Arquitectura y Organización del Código

El proyecto sigue una separación clara de responsabilidades por capas:

### Backend (`com.gamestore.backend`)
```text
src/main/java/com/gamestore/backend/
├── config/          # DataSeeder (datos iniciales)
├── controller/      # Endpoints REST (AuthController, GameController, OrderController)
├── model/           # Entidades JPA (User, Game, Order, OrderItem, Role)
├── repository/      # Interfaces JpaRepository (UserRepository, GameRepository, OrderRepository)
└── security/        # SecurityConfig, JwtUtil, JwtFilter
