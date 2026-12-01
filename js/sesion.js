// Manejo exclusivo del token JWT en localStorage
const TOKEN_KEY = "automarket_token";

export function guardarToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function obtenerToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function borrarToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function cerrarSesion() {
  borrarToken();
  window.location.href = "index.html";
}

export function requiereSesion() {
  if (!obtenerToken()) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}
