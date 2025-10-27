const modal = document.getElementById("modalAgregar");
const modalEditar = document.getElementById("modalEditar");

const btnAgregar = document.getElementById("btnAgregar");
const cerrar = document.querySelector(".cerrar");
const cerrarEditar = document.querySelector(".cerrar-editar");

const form = document.getElementById("formAgregar");
const formEditar = document.getElementById("formEditar");

const tabla = document.getElementById("tablaCuerpo");
const buscarInput = document.getElementById("buscarInput");
const filtroEstado = document.getElementById("filtroEstado");

const btnCerrarSesion = document.getElementById("btnCerrarSesion");

let filaEnEdicion = null; // fila que se está editando

// ====== FUNCIONES DE VALIDACIÓN ======
function validarLetras(texto) {
  const regex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
  return regex.test(texto.trim());
}

function validarObligatorio(texto) {
  return texto.trim() !== "";
}

// ====== MODALES ======
btnAgregar.addEventListener("click", () => modal.style.display = "flex");
cerrar.addEventListener("click", () => modal.style.display = "none");
cerrarEditar.addEventListener("click", () => modalEditar.style.display = "none");

window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
  if (e.target === modalEditar) modalEditar.style.display = "none";
});

// ====== FUNCIONES AUXILIARES ======
function obtenerClaseEstado(estado) {
  switch (estado) {
    case "Operativo":
      return "operativo";
    case "En mantenimiento":
      return "mantenimiento";
    case "Dañado":
      return "baja";
    default:
      return "";
  }
}

function agregarFila(codigo, tipo, marca, serial, ubicacion, autor, estado) {
  const claseEstado = obtenerClaseEstado(estado);

  const fila = document.createElement("tr");
  fila.innerHTML = `
    <td>${codigo}</td>
    <td>${tipo}</td>
    <td>${marca}</td>
    <td>${serial}</td>
    <td>${ubicacion}</td>
    <td>${autor}</td>
    <td><span class="estado ${claseEstado}">${estado}</span></td>
    <td>
      <button class="editar">Editar</button>
      <button class="operativo">Operativo</button>
      <button class="mantenimiento">Mantenimiento</button>
      <button class="baja">Baja</button>
    </td>
  `;
  tabla.appendChild(fila);
  actualizarKPIs();
  aplicarFiltros();
}

// ====== FORMULARIO AGREGAR ======
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const codigo = document.getElementById("codigo").value;
  const tipo = document.getElementById("tipo").value;
  const marca = document.getElementById("marca").value;
  const serial = document.getElementById("serial").value;
  const ubicacion = document.getElementById("ubicacion").value;
  const autor = document.getElementById("autor").value;
  const estado = document.getElementById("estado").value;

  if (!validarObligatorio(codigo)) return alert("El código es obligatorio.");
  if (!validarObligatorio(tipo) || !validarLetras(tipo)) return alert("El tipo debe contener solo letras.");
  if (!validarObligatorio(marca)) return alert("La marca/modelo es obligatoria.");
  if (!validarObligatorio(serial)) return alert("El serial es obligatorio.");
  if (!validarObligatorio(ubicacion)) return alert("La ubicación es obligatoria.");
  if (!validarObligatorio(autor) || !validarLetras(autor)) return alert("El encargado debe contener solo letras.");
  if (!validarObligatorio(estado)) return alert("Debe seleccionar un estado.");

  agregarFila(codigo, tipo, marca, serial, ubicacion, autor, estado);

  form.reset();
  modal.style.display = "none";
});

// ====== FORMULARIO EDITAR ======
formEditar.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!filaEnEdicion) return;

  const nuevoCodigo = document.getElementById("editarCodigo").value;
  const nuevoTipo = document.getElementById("editarTipo").value;
  const nuevaMarca = document.getElementById("editarMarca").value;
  const nuevoSerial = document.getElementById("editarSerial").value;
  const nuevaUbicacion = document.getElementById("editarUbicacion").value;
  const nuevoAutor = document.getElementById("editarAutor").value;

  if (!validarObligatorio(nuevoCodigo)) return alert("El código es obligatorio.");
  if (!validarObligatorio(nuevoTipo) || !validarLetras(nuevoTipo)) return alert("El tipo debe contener solo letras.");
  if (!validarObligatorio(nuevaMarca)) return alert("La marca/modelo es obligatoria.");
  if (!validarObligatorio(nuevoSerial)) return alert("El serial es obligatorio.");
  if (!validarObligatorio(nuevaUbicacion)) return alert("La ubicación es obligatoria.");
  if (!validarObligatorio(nuevoAutor) || !validarLetras(nuevoAutor)) return alert("El encargado debe contener solo letras.");

  const estadoActual = filaEnEdicion.querySelector(".estado").textContent;
  const claseEstado = obtenerClaseEstado(estadoActual);

  filaEnEdicion.children[0].textContent = nuevoCodigo;
  filaEnEdicion.children[1].textContent = nuevoTipo;
  filaEnEdicion.children[2].textContent = nuevaMarca;
  filaEnEdicion.children[3].textContent = nuevoSerial;
  filaEnEdicion.children[4].textContent = nuevaUbicacion;
  filaEnEdicion.children[5].textContent = nuevoAutor;
  filaEnEdicion.children[6].innerHTML = `<span class="estado ${claseEstado}">${estadoActual}</span>`;

  modalEditar.style.display = "none";
  filaEnEdicion = null;
  actualizarKPIs();
});

// ====== EDITAR Y CAMBIAR ESTADO ======
tabla.addEventListener("click", (e) => {
  const fila = e.target.closest("tr");
  if (!fila) return;

  // EDITAR
  if (e.target.classList.contains("editar")) {
    filaEnEdicion = fila;

    document.getElementById("editarCodigo").value = fila.children[0].textContent;
    document.getElementById("editarTipo").value = fila.children[1].textContent;
    document.getElementById("editarMarca").value = fila.children[2].textContent;
    document.getElementById("editarSerial").value = fila.children[3].textContent;
    document.getElementById("editarUbicacion").value = fila.children[4].textContent;
    document.getElementById("editarAutor").value = fila.children[5].textContent;

    modalEditar.style.display = "flex";
  }

  const estado = fila.querySelector(".estado");

  if (e.target.classList.contains("mantenimiento")) {
    estado.textContent = "En mantenimiento";
    estado.className = "estado mantenimiento";
    actualizarKPIs();
  }

  if (e.target.classList.contains("baja")) {
    estado.textContent = "Dañado";
    estado.className = "estado baja";
    actualizarKPIs();
  }

  if (e.target.classList.contains("operativo")) {
    estado.textContent = "Operativo";
    estado.className = "estado operativo";
    actualizarKPIs();
  }
});

// ====== ACTUALIZAR KPIs ======
function actualizarKPIs() {
  const filas = [...tabla.querySelectorAll("tr")];
  const total = filas.length;
  const operativos = filas.filter(f => f.querySelector(".estado.operativo")).length;
  const mantenimiento = filas.filter(f => f.querySelector(".estado.mantenimiento")).length;
  const danados = filas.filter(f => f.querySelector(".estado.baja")).length;

  document.querySelector(".kpi-total").textContent = total;
  document.querySelector(".kpi-operativos").textContent = operativos;
  document.querySelector(".kpi-mantenimiento").textContent = mantenimiento;
  document.querySelector(".kpi-danados").textContent = danados;
}

// ====== BUSCADOR Y FILTRO ======
buscarInput.addEventListener("input", aplicarFiltros);
filtroEstado.addEventListener("change", aplicarFiltros);

function aplicarFiltros() {
  const textoBuscar = buscarInput.value.toLowerCase();
  const estadoFiltro = filtroEstado.value;

  [...tabla.querySelectorAll("tr")].forEach(fila => {
    const textoFila = Array.from(fila.children)
      .slice(0, 6)
      .map(td => td.textContent.toLowerCase())
      .join(" ");

    const estadoFila = fila.querySelector(".estado").textContent;

    fila.style.display = (textoFila.includes(textoBuscar) && (!estadoFiltro || estadoFila === estadoFiltro)) ? "" : "none";
  });
}

// ====== CERRAR SESIÓN ======
btnCerrarSesion.addEventListener("click", () => {
  window.location.href = "login.html";
});
