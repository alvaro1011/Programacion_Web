# AutoMarket Front-end

Aplicación web de **AutoMarket** construida con **HTML**, **CSS** y **JavaScript modular (`fetch`)**, conectada a la API REST del repositorio **Programacion_Web-api**.

## Estructura del proyecto

```text
Programacion_Web/
├── index.html                  # Inicio de sesión y registro
├── app.html                    # Catálogo y CRUD completo (6 endpoints)
├── assets/                     # Imágenes locales de vehículos
├── css/
│   └── styles.css              # Estilos de autenticación, catálogo y modales
├── js/
│   ├── config.js               # URL base de la API (http://localhost:3000/api)
│   ├── sesion.js               # Guarda, obtiene y borra el token JWT en localStorage
│   ├── pages/
│   │   ├── auth.page.js        # DOM, eventos y errores por campo de index.html
│   │   └── app.page.js         # DOM, eventos, compresión de imagen y CRUD en app.html
│   └── services/
│       ├── auth.service.js     # Peticiones fetch para registro, login y perfil
│       └── vehiculos.service.js# Peticiones fetch para los 6 endpoints CRUD
└── README.md
```

## Cómo ejecutarlo

1. Asegúrate de tener corriendo el back-end (**Programacion_Web-api**) en `http://localhost:3000`.
   *(Si ejecutas la API en otro puerto o URL, actualiza `API_URL` en `js/config.js`.)*
2. Abre esta carpeta con un servidor HTTP local (el proyecto usa módulos ES `type="module"`, por lo que no debe abrirse directamente con `file://`):
   - **Con Live Server (VS Code):** clic derecho en `index.html` → *Open with Live Server*.
   - **Con Node / npx:**
     ```bash
     npx serve . -l 5500
     ```
3. Abre `http://localhost:5500` en tu navegador.

## Funcionalidades implementadas

- **Autenticación (`index.html`):** registro e inicio de sesión contra `/api/registro` y `/api/login`, mostrando los errores devueltos por la API debajo de cada campo (`nombre`, `email`, `password`).
- **Token JWT en `localStorage` (`js/sesion.js`):** únicamente se almacena el token; los datos del catálogo y el rol del usuario se consultan siempre desde la API con `fetch` y se envían con `Authorization: Bearer <token>`.
- **CRUD completo de vehículos (`app.html`):**
  - `GET /api/vehiculos`: listado con búsqueda por texto y filtros por tipo y estado.
  - `GET /api/vehiculos/:id`: modal con el detalle completo del vehículo (incluyendo opciones 1–5 y foto).
  - `POST /api/vehiculos`: publicación de vehículo nuevo con carga y compresión automática de imagen y selección de opciones 1–5.
  - `PUT /api/vehiculos/:id`: edición completa del vehículo.
  - `PATCH /api/vehiculos/:id`: ajuste rápido de precio y estado.
  - `DELETE /api/vehiculos/:id`: eliminación con confirmación (solo disponible para usuarios con rol `admin` verificado en la base de datos).
- **Errores por campo en el DOM:** cada error devuelto por la API (`errores`) se muestra debajo de su respectivo campo en los formularios de login, registro, creación/edición y ajuste rápido.
