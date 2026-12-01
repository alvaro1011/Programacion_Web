import { API_URL } from "../config.js";
import { obtenerToken, borrarToken } from "../sesion.js";

async function request(endpoint, options = {}) {
  const token = obtenerToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    borrarToken();
    window.location.href = "login.html";
    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
  }

  if (response.status === 204) {
    return null;
  }

  const texto = await response.text();
  let data = null;
  if (texto) {
    try {
      data = JSON.parse(texto);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Error HTTP ${response.status}`);
    error.status = response.status;
    error.errores = data?.errores || {};
    throw error;
  }

  return data;
}

// 1. GET /api/vehiculos
export function obtenerVehiculos(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.q) params.set("q", filtros.q);
  if (filtros.category) params.set("category", filtros.category);
  if (filtros.status) params.set("status", filtros.status);
  const query = params.toString();
  return request(`/vehiculos${query ? `?${query}` : ""}`, { method: "GET" });
}

// 2. GET /api/vehiculos/:id
export function obtenerVehiculoPorId(id) {
  return request(`/vehiculos/${encodeURIComponent(id)}`, { method: "GET" });
}

// 3. POST /api/vehiculos
export function crearVehiculo(datos) {
  return request("/vehiculos", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

// 4. PUT /api/vehiculos/:id
export function actualizarVehiculoCompleto(id, datos) {
  return request(`/vehiculos/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });
}

// 5. PATCH /api/vehiculos/:id
export function actualizarVehiculoParcial(id, datos) {
  return request(`/vehiculos/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });
}

// 6. DELETE /api/vehiculos/:id
export function eliminarVehiculo(id) {
  return request(`/vehiculos/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
