/* ===================== AUTH.JS ===================== */

/* ======= FUNCIONES AUXILIARES ======= */
function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem("usuarios")) || [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

function mostrarAlerta(mensaje) {
  alert(mensaje);
}

function validarCorreoUleam(email) {
  const regex = /^[a-zA-Z0-9._%+-]+@live\.uleam\.edu\.ec$/;
  return regex.test(email);
}

function validarCedula(cedula) {
  const regex = /^\d{10,}$/;
  return regex.test(cedula);
}

function validarPassword(password) {
  return password.length >= 6;
}

function validarSoloLetras(texto) {
  const regex = /^[a-zA-ZÀ-ÿ\s]+$/; // Letras y espacios
  return regex.test(texto);
}

/* ==================== REGISTRO ==================== */
const registroForm = document.querySelector(".registro form");
if (registroForm) {
  registroForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombres = registroForm.querySelector('input[placeholder="Nombres completos"]').value.trim();
    const cedula = registroForm.querySelector('input[placeholder="Número de Cédula"]').value.trim();
    const email = registroForm.querySelector('input[placeholder="Correo institucional"]').value.trim();
    const password = registroForm.querySelector('input[placeholder="Contraseña"]').value.trim();
    const confirmar = registroForm.querySelector('input[placeholder="Confirmar contraseña"]').value.trim();

    // Validaciones
    if (!nombres || !cedula || !email || !password || !confirmar) {
      mostrarAlerta("Todos los campos son obligatorios.");
      return;
    }

    if (!validarSoloLetras(nombres)) {
      mostrarAlerta("El campo 'Nombres completos' solo puede contener letras y espacios.");
      return;
    }

    if (!validarCedula(cedula)) {
      mostrarAlerta("La cédula debe contener solo números y tener al menos 5 dígitos.");
      return;
    }

    if (!validarCorreoUleam(email)) {
      mostrarAlerta("El correo debe ser institucional y terminar en @live.uleam.edu.ec");
      return;
    }

    if (!validarPassword(password)) {
      mostrarAlerta("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmar) {
      mostrarAlerta("Las contraseñas no coinciden.");
      return;
    }

    const usuarios = obtenerUsuarios();
    const usuarioExistente = usuarios.find(u => u.cedula === cedula || u.email === email);
    if (usuarioExistente) {
      mostrarAlerta("Este usuario ya está registrado.");
      return;
    }

    usuarios.push({ nombres, cedula, email, password });
    guardarUsuarios(usuarios);

    mostrarAlerta("Registro exitoso. Ahora puedes iniciar sesión.");
    window.location.href = "login.html";
  });
}

/* ==================== LOGIN ==================== */
const loginForm = document.querySelector(".login form");
const loginButton = document.querySelector(".login .boton");

if (loginForm && loginButton) {
  loginButton.addEventListener("click", (e) => {
    e.preventDefault();

    const cedula = loginForm.querySelector('input[type="text"]').value.trim();
    const password = loginForm.querySelector('input[type="password"]').value.trim();

    if (!cedula || !password) {
      mostrarAlerta("Por favor, completa todos los campos.");
      return;
    }

    if (!validarCedula(cedula)) {
      mostrarAlerta("Cédula inválida.");
      return;
    }

    const usuarios = obtenerUsuarios();
    const usuarioValido = usuarios.find(
      (u) => u.cedula === cedula && u.password === password
    );

    if (usuarioValido) {
      sessionStorage.setItem("usuarioLogueado", JSON.stringify(usuarioValido));
      window.location.href = "dashboard.html";
    } else {
      mostrarAlerta("Cédula o contraseña incorrecta.");
    }
  });
}
