# AutoMarket Front-end

Aplicación web de **AutoMarket** construida con **HTML**, **CSS** y **JavaScript modular (`fetch`)**, conectada a la API REST del repositorio **Programacion_Web-api**.

## Estructura del proyecto

```text
Programacion_Web/
├── index.html                  # Catálogo público y panel CRUD para administrador (6 endpoints)
├── login.html                  # Inicio de sesión y registro
├── assets/                     # Imágenes locales de vehículos
├── css/
│   └── styles.css              # Estilos de catálogo, modales CRUD y autenticación
├── js/
│   ├── config.js               # URL base de la API (http://localhost:3000/api)
│   ├── sesion.js               # Guarda, obtiene y borra el token JWT en localStorage
│   ├── pages/
│   │   ├── app.page.js         # DOM, eventos, compresión de imagen y CRUD en index.html
│   │   └── auth.page.js        # DOM, eventos y errores por campo de login.html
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

## Funcionalidades y control por roles

- **Catálogo público (`index.html`):** cualquier visitante o usuario puede consultar vehículos (`GET /api/vehiculos`), filtrar por texto/categoría/estado y abrir el detalle (`GET /api/vehiculos/:id`).
- **Autenticación (`login.html`):** accesible desde el botón **Iniciar sesión**. Permite registrarse (`POST /api/registro`) e iniciar sesión (`POST /api/login`), mostrando errores por campo debajo de cada input.
- **Token JWT en `localStorage` (`js/sesion.js`):** únicamente se almacena el token; el rol del usuario se consulta desde `GET /api/perfil` (verificado en MySQL) y el token se envía en `Authorization: Bearer <token>`.
- **CRUD protegido solo para `admin`:** si inicias sesión con rol `usuario`, únicamente puedes consultar el catálogo; si inicias sesión como `admin`, se habilitan **+ Publicar Vehículo** (`POST`), **Editar** (`PUT`), **Ajustar** (`PATCH`) y **Eliminar** (`DELETE`).
