import { login, registrar, obtenerPerfil } from "../services/auth.service.js";
import { guardarToken, obtenerToken, borrarToken } from "../sesion.js";

document.addEventListener("DOMContentLoaded", async () => {
  // Si ya hay un token válido en localStorage, verificarlo contra la API y volver al catálogo
  if (obtenerToken()) {
    try {
      await obtenerPerfil();
      window.location.href = "index.html";
      return;
    } catch {
      borrarToken();
    }
  }

  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const authAlert = document.getElementById("authAlert");

  const loginFields = {
    email: {
      input: document.getElementById("loginEmail"),
      error: document.getElementById("loginEmailError"),
    },
    password: {
      input: document.getElementById("loginPassword"),
      error: document.getElementById("loginPasswordError"),
    },
  };

  const registerFields = {
    nombre: {
      input: document.getElementById("regNombre"),
      error: document.getElementById("regNombreError"),
    },
    email: {
      input: document.getElementById("regEmail"),
      error: document.getElementById("regEmailError"),
    },
    password: {
      input: document.getElementById("regPassword"),
      error: document.getElementById("regPasswordError"),
    },
  };

  function limpiarErrores(fieldMap) {
    Object.values(fieldMap).forEach(({ input, error }) => {
      input.classList.remove("input-error");
      error.textContent = "";
    });
  }

  function mostrarErroresPorCampo(fieldMap, errores = {}) {
    Object.entries(errores).forEach(([campo, mensaje]) => {
      if (fieldMap[campo]) {
        fieldMap[campo].input.classList.add("input-error");
        fieldMap[campo].error.textContent = mensaje;
      }
    });
  }

  function mostrarAlerta(mensaje, tipo = "error") {
    authAlert.textContent = mensaje;
    authAlert.className = `alert ${tipo === "success" ? "alert-success" : "alert-error"}`;
  }

  function ocultarAlerta() {
    authAlert.className = "alert hidden";
    authAlert.textContent = "";
  }

  tabLogin.addEventListener("click", () => {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    limpiarErrores(loginFields);
    limpiarErrores(registerFields);
    ocultarAlerta();
  });

  tabRegister.addEventListener("click", () => {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    limpiarErrores(loginFields);
    limpiarErrores(registerFields);
    ocultarAlerta();
  });

  loginForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(loginFields);
    ocultarAlerta();

    try {
      const data = await login(
        loginFields.email.input.value,
        loginFields.password.input.value
      );
      guardarToken(data.token);
      window.location.href = "index.html";
    } catch (error) {
      if (error.errores && Object.keys(error.errores).length > 0) {
        mostrarErroresPorCampo(loginFields, error.errores);
      } else {
        mostrarAlerta(error.message || "No se pudo iniciar sesión.", "error");
      }
    }
  });

  registerForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(registerFields);
    ocultarAlerta();

    try {
      await registrar(
        registerFields.nombre.input.value,
        registerFields.email.input.value,
        registerFields.password.input.value
      );
      registerForm.reset();
      tabLogin.click();
      mostrarAlerta("Cuenta creada correctamente. Ahora puedes iniciar sesión.", "success");
    } catch (error) {
      if (error.errores && Object.keys(error.errores).length > 0) {
        mostrarErroresPorCampo(registerFields, error.errores);
      } else {
        mostrarAlerta(error.message || "No se pudo completar el registro.", "error");
      }
    }
  });
});
