import { obtenerPerfil } from "../services/auth.service.js";
import {
  obtenerVehiculos,
  obtenerVehiculoPorId,
  crearVehiculo,
  actualizarVehiculoCompleto,
  actualizarVehiculoParcial,
  eliminarVehiculo,
} from "../services/vehiculos.service.js";
import { obtenerToken, borrarToken, cerrarSesion } from "../sesion.js";

const ANCHO_MAXIMO_IMG = 800;
const CALIDAD_JPEG = 0.7;

function leerArchivoComoDataUrl(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = () => reject(lector.error);
    lector.readAsDataURL(archivo);
  });
}

function cargarImagen(origen) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.onload = () => resolve(imagen);
    imagen.onerror = reject;
    imagen.src = origen;
  });
}

async function comprimirImagen(archivo) {
  const origen = await leerArchivoComoDataUrl(archivo);
  const imagen = await cargarImagen(origen);
  const escala = Math.min(1, ANCHO_MAXIMO_IMG / imagen.width);
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);

  const contexto = lienzo.getContext("2d");
  contexto.fillStyle = "#ffffff";
  contexto.fillRect(0, 0, lienzo.width, lienzo.height);
  contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

  return lienzo.toDataURL("image/jpeg", CALIDAD_JPEG);
}

function formatearPrecio(valor) {
  return `$${Number(valor).toLocaleString("es-CO")}`;
}

document.addEventListener("DOMContentLoaded", async () => {
  const userPill = document.getElementById("userPill");
  const userNameEl = document.getElementById("userName");
  const userRoleEl = document.getElementById("userRole");
  const btnLoginLink = document.getElementById("btnLoginLink");
  const btnLogout = document.getElementById("btnLogout");
  const btnOpenCreate = document.getElementById("btnOpenCreate");

  const globalAlert = document.getElementById("globalAlert");
  const globalAlertText = document.getElementById("globalAlertText");
  const btnCloseAlert = document.getElementById("btnCloseAlert");

  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const statusFilter = document.getElementById("statusFilter");
  const vehicleCatalog = document.getElementById("vehicleCatalog");
  const catalogCount = document.getElementById("catalogCount");

  // Modal Crear / Editar completo (POST / PUT)
  const formModal = document.getElementById("formModal");
  const modalTitle = document.getElementById("modalTitle");
  const btnCloseFormModal = document.getElementById("btnCloseFormModal");
  const btnCancelForm = document.getElementById("btnCancelForm");
  const btnSubmitForm = document.getElementById("btnSubmitForm");
  const vehicleForm = document.getElementById("vehicleForm");
  const vehicleImageFile = document.getElementById("vehicleImageFile");
  const imagePreview = document.getElementById("imagePreview");
  const btnRemoveImage = document.getElementById("btnRemoveImage");
  const optionsContainer = document.getElementById("vehicleOptions");

  const formFields = {
    title: { input: document.getElementById("vehicleTitle"), error: document.getElementById("titleError") },
    category: { input: document.getElementById("vehicleCategory"), error: document.getElementById("categoryError") },
    price: { input: document.getElementById("vehiclePrice"), error: document.getElementById("priceError") },
    status: { input: document.getElementById("vehicleStatus"), error: document.getElementById("statusError") },
    contact: { input: document.getElementById("vehicleContact"), error: document.getElementById("contactError") },
    img: { input: vehicleImageFile, error: document.getElementById("imageError") },
    options: { input: optionsContainer, error: document.getElementById("optionsError") },
  };

  // Modal Ajuste rápido (PATCH)
  const patchModal = document.getElementById("patchModal");
  const btnClosePatchModal = document.getElementById("btnClosePatchModal");
  const btnCancelPatch = document.getElementById("btnCancelPatch");
  const patchForm = document.getElementById("patchForm");
  const patchVehicleName = document.getElementById("patchVehicleName");
  const patchFields = {
    price: { input: document.getElementById("patchPrice"), error: document.getElementById("patchPriceError") },
    status: { input: document.getElementById("patchStatus"), error: document.getElementById("patchStatusError") },
  };

  // Modal Detalles (GET /:id)
  const detailModal = document.getElementById("detailModal");
  const btnCloseDetailModal = document.getElementById("btnCloseDetailModal");
  const btnCloseDetailFooter = document.getElementById("btnCloseDetailFooter");

  // Modal Confirmación Eliminar (DELETE)
  const deleteModal = document.getElementById("deleteModal");
  const deleteTargetText = document.getElementById("deleteTargetText");
  const btnCancelDelete = document.getElementById("btnCancelDelete");
  const btnConfirmDelete = document.getElementById("btnConfirmDelete");

  let usuarioActual = null;
  let editingId = null;
  let patchingId = null;
  let deletingId = null;
  let imagenActual = null;
  let imagenPendiente = Promise.resolve();

  function mostrarAlerta(mensaje, tipo = "error") {
    globalAlertText.textContent = mensaje;
    globalAlert.className = `alert ${tipo === "success" ? "alert-success" : "alert-error"}`;
  }

  function ocultarAlerta() {
    globalAlert.className = "alert hidden";
    globalAlertText.textContent = "";
  }

  function limpiarErrores(fieldMap) {
    Object.values(fieldMap).forEach(({ input, error }) => {
      if (input) input.classList.remove("input-error");
      if (error) error.textContent = "";
    });
  }

  function mostrarErroresPorCampo(fieldMap, errores = {}) {
    Object.entries(errores).forEach(([campo, mensaje]) => {
      if (fieldMap[campo]) {
        if (fieldMap[campo].input) {
          fieldMap[campo].input.classList.add("input-error");
        }
        if (fieldMap[campo].error) {
          fieldMap[campo].error.textContent = mensaje;
        }
      }
    });
  }

  function actualizarVistaPrevia(origen) {
    imagePreview.classList.toggle("hidden", !origen);
    btnRemoveImage.classList.toggle("hidden", !origen);
    if (origen) {
      imagePreview.src = origen;
    } else {
      imagePreview.removeAttribute("src");
    }
  }

  function leerOpcionesSeleccionadas() {
    const marcadas = document.querySelectorAll('input[name="options"]:checked');
    return [...marcadas].map((casilla) => Number(casilla.value));
  }

  function marcarOpciones(valores = []) {
    const set = new Set((valores || []).map(Number));
    document.querySelectorAll('input[name="options"]').forEach((casilla) => {
      casilla.checked = set.has(Number(casilla.value));
    });
  }

  function actualizarNavbarSesion() {
    const hayUsuario = Boolean(usuarioActual);
    const esAdmin = usuarioActual?.rol === "admin";

    userPill.classList.toggle("hidden", !hayUsuario);
    btnLogout.classList.toggle("hidden", !hayUsuario);
    btnLoginLink.classList.toggle("hidden", hayUsuario);
    btnOpenCreate.classList.toggle("hidden", !esAdmin);

    if (hayUsuario) {
      userNameEl.textContent = usuarioActual.nombre || usuarioActual.email;
      userRoleEl.textContent = usuarioActual.rol;
      userRoleEl.classList.toggle("admin", esAdmin);
    }
  }

  async function cargarPerfilActual() {
    if (!obtenerToken()) {
      usuarioActual = null;
      actualizarNavbarSesion();
      return;
    }

    try {
      const { usuario } = await obtenerPerfil();
      usuarioActual = usuario;
    } catch (error) {
      if (error.status === 401) {
        borrarToken();
      }
      usuarioActual = null;
    }
    actualizarNavbarSesion();
  }

  function crearLineaInfo(etiqueta, valor) {
    const p = document.createElement("p");
    p.className = "card-info";
    const strong = document.createElement("strong");
    strong.textContent = `${etiqueta}: `;
    p.append(strong, document.createTextNode(valor));
    return p;
  }

  function crearTarjetaVehiculo(vehiculo) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = String(vehiculo.id);

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-img-container";

    if (vehiculo.img) {
      const img = document.createElement("img");
      img.className = "card-img";
      img.src = vehiculo.img;
      img.alt = vehiculo.title;
      img.onerror = () => {
        imgWrap.replaceChildren();
        const fallback = document.createElement("div");
        fallback.className = "sin-imagen";
        fallback.textContent = "Sin foto";
        imgWrap.appendChild(fallback);
      };
      imgWrap.appendChild(img);
    } else {
      const sinFoto = document.createElement("div");
      sinFoto.className = "sin-imagen";
      sinFoto.textContent = "Sin foto";
      imgWrap.appendChild(sinFoto);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = vehiculo.title;

    const opcionesTexto =
      Array.isArray(vehiculo.options) && vehiculo.options.length > 0
        ? vehiculo.options.join(", ")
        : "Ninguna";

    const price = document.createElement("p");
    price.className = "card-price";
    price.textContent = formatearPrecio(vehiculo.price);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const btnVer = document.createElement("button");
    btnVer.type = "button";
    btnVer.className = "btn btn-secondary btn-view";
    btnVer.textContent = "Ver Detalles";

    actions.appendChild(btnVer);

    if (usuarioActual?.rol === "admin") {
      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.className = "btn btn-warning btn-edit";
      btnEditar.textContent = "Editar";

      const btnPatch = document.createElement("button");
      btnPatch.type = "button";
      btnPatch.className = "btn btn-info btn-patch";
      btnPatch.textContent = "Ajustar";

      const btnEliminar = document.createElement("button");
      btnEliminar.type = "button";
      btnEliminar.className = "btn btn-danger btn-delete";
      btnEliminar.textContent = "Eliminar";

      actions.append(btnEditar, btnPatch, btnEliminar);
    }

    body.append(
      title,
      crearLineaInfo("Categoría", vehiculo.category),
      crearLineaInfo("Estado", vehiculo.status),
      crearLineaInfo("Opciones", opcionesTexto),
      price,
      actions
    );

    card.append(imgWrap, body);
    return card;
  }

  async function cargarCatalogo() {
    try {
      const vehiculos = await obtenerVehiculos({
        q: searchInput.value.trim(),
        category: categoryFilter.value,
        status: statusFilter.value,
      });

      vehicleCatalog.replaceChildren();
      catalogCount.textContent = `${vehiculos.length} ${vehiculos.length === 1 ? "vehículo" : "vehículos"}`;

      if (vehiculos.length === 0) {
        const empty = document.createElement("p");
        empty.className = "mensaje-vacio";
        empty.textContent = "No se encontraron vehículos con esos filtros.";
        vehicleCatalog.appendChild(empty);
        return;
      }

      vehiculos.forEach((v) => vehicleCatalog.appendChild(crearTarjetaVehiculo(v)));
    } catch (error) {
      mostrarAlerta(error.message || "Error al cargar el catálogo desde la API.");
    }
  }

  function abrirModalCrear() {
    editingId = null;
    imagenActual = null;
    vehicleForm.reset();
    marcarOpciones([]);
    limpiarErrores(formFields);
    actualizarVistaPrevia(null);
    modalTitle.textContent = "Registrar Nuevo Vehículo";
    btnSubmitForm.textContent = "Publicar Vehículo";
    formModal.classList.remove("hidden");
  }

  async function abrirModalEditar(id) {
    try {
      const v = await obtenerVehiculoPorId(id);
      editingId = v.id;
      imagenActual = v.img || null;
      vehicleForm.reset();
      limpiarErrores(formFields);

      formFields.title.input.value = v.title;
      formFields.category.input.value = v.category;
      formFields.price.input.value = v.price;
      formFields.status.input.value = v.status;
      formFields.contact.input.value = v.contact;
      marcarOpciones(v.options);
      actualizarVistaPrevia(imagenActual);

      modalTitle.textContent = "Editar Publicación (PUT)";
      btnSubmitForm.textContent = "Guardar Cambios";
      formModal.classList.remove("hidden");
    } catch (error) {
      mostrarAlerta(error.message);
    }
  }

  async function abrirModalPatch(id) {
    try {
      const v = await obtenerVehiculoPorId(id);
      patchingId = v.id;
      limpiarErrores(patchFields);
      patchVehicleName.textContent = v.title;
      patchFields.price.input.value = v.price;
      patchFields.status.input.value = v.status;
      patchModal.classList.remove("hidden");
    } catch (error) {
      mostrarAlerta(error.message);
    }
  }

  async function abrirModalDetalles(id) {
    try {
      const v = await obtenerVehiculoPorId(id);
      const detailImg = document.getElementById("detailImg");
      detailImg.classList.toggle("hidden", !v.img);
      if (v.img) {
        detailImg.src = v.img;
      } else {
        detailImg.removeAttribute("src");
      }
      detailImg.alt = v.title;

      document.getElementById("detailTitle").textContent = v.title;
      document.getElementById("detailCategory").textContent = v.category;
      document.getElementById("detailStatus").textContent = v.status;
      document.getElementById("detailOptions").textContent =
        Array.isArray(v.options) && v.options.length > 0 ? v.options.join(", ") : "Ninguna";
      document.getElementById("detailPrice").textContent = formatearPrecio(v.price);
      document.getElementById("detailContact").textContent = v.contact;
      detailModal.classList.remove("hidden");
    } catch (error) {
      mostrarAlerta(error.message);
    }
  }

  vehicleImageFile.addEventListener("change", (evento) => {
    const archivo = evento.target.files[0];
    formFields.img.error.textContent = "";
    formFields.img.input.classList.remove("input-error");

    if (!archivo) return;

    imagenPendiente = comprimirImagen(archivo)
      .then((dataUrl) => {
        imagenActual = dataUrl;
        actualizarVistaPrevia(dataUrl);
      })
      .catch(() => {
        formFields.img.input.classList.add("input-error");
        formFields.img.error.textContent = "El archivo seleccionado no es una imagen válida.";
      });
  });

  btnRemoveImage.addEventListener("click", () => {
    imagenActual = null;
    vehicleImageFile.value = "";
    actualizarVistaPrevia(null);
  });

  vehicleForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formFields);
    await imagenPendiente;

    const rawPrice = formFields.price.input.value;
    const payload = {
      title: formFields.title.input.value,
      category: formFields.category.input.value,
      status: formFields.status.input.value,
      price: rawPrice === "" ? "" : Number(rawPrice),
      contact: formFields.contact.input.value,
      options: leerOpcionesSeleccionadas(),
      img: imagenActual,
    };

    try {
      if (editingId) {
        await actualizarVehiculoCompleto(editingId, payload);
        mostrarAlerta("Vehículo actualizado correctamente (PUT).", "success");
      } else {
        await crearVehiculo(payload);
        mostrarAlerta("Vehículo publicado correctamente (POST).", "success");
      }
      formModal.classList.add("hidden");
      await cargarCatalogo();
    } catch (error) {
      if (error.errores && Object.keys(error.errores).length > 0) {
        mostrarErroresPorCampo(formFields, error.errores);
      } else {
        mostrarAlerta(error.message || "No se pudo guardar el vehículo.");
      }
    }
  });

  patchForm.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(patchFields);

    const rawPrice = patchFields.price.input.value;
    const payload = {
      price: rawPrice === "" ? "" : Number(rawPrice),
      status: patchFields.status.input.value,
    };

    try {
      await actualizarVehiculoParcial(patchingId, payload);
      patchModal.classList.add("hidden");
      mostrarAlerta("Precio y estado actualizados parcialmente (PATCH).", "success");
      await cargarCatalogo();
    } catch (error) {
      if (error.errores && Object.keys(error.errores).length > 0) {
        mostrarErroresPorCampo(patchFields, error.errores);
      } else {
        mostrarAlerta(error.message || "No se pudo actualizar el vehículo.");
      }
    }
  });

  vehicleCatalog.addEventListener("click", (evento) => {
    const card = evento.target.closest(".card");
    if (!card) return;
    const id = Number(card.dataset.id);

    if (evento.target.classList.contains("btn-view")) {
      abrirModalDetalles(id);
    } else if (evento.target.classList.contains("btn-edit")) {
      abrirModalEditar(id);
    } else if (evento.target.classList.contains("btn-patch")) {
      abrirModalPatch(id);
    } else if (evento.target.classList.contains("btn-delete")) {
      deletingId = id;
      deleteTargetText.textContent = card.querySelector(".card-title").textContent;
      deleteModal.classList.remove("hidden");
    }
  });

  btnConfirmDelete.addEventListener("click", async () => {
    if (!deletingId) return;
    try {
      await eliminarVehiculo(deletingId);
      deleteModal.classList.add("hidden");
      deletingId = null;
      mostrarAlerta("Vehículo eliminado correctamente (DELETE).", "success");
      await cargarCatalogo();
    } catch (error) {
      deleteModal.classList.add("hidden");
      mostrarAlerta(error.message || "No se pudo eliminar el vehículo.");
    }
  });

  btnOpenCreate.addEventListener("click", abrirModalCrear);
  btnCloseFormModal.addEventListener("click", () => formModal.classList.add("hidden"));
  btnCancelForm.addEventListener("click", () => formModal.classList.add("hidden"));
  btnClosePatchModal.addEventListener("click", () => patchModal.classList.add("hidden"));
  btnCancelPatch.addEventListener("click", () => patchModal.classList.add("hidden"));
  btnCloseDetailModal.addEventListener("click", () => detailModal.classList.add("hidden"));
  btnCloseDetailFooter.addEventListener("click", () => detailModal.classList.add("hidden"));
  btnCancelDelete.addEventListener("click", () => deleteModal.classList.add("hidden"));
  btnCloseAlert.addEventListener("click", ocultarAlerta);
  btnLogout.addEventListener("click", cerrarSesion);

  searchInput.addEventListener("input", cargarCatalogo);
  categoryFilter.addEventListener("change", cargarCatalogo);
  statusFilter.addEventListener("change", cargarCatalogo);

  await cargarPerfilActual();
  await cargarCatalogo();
});
