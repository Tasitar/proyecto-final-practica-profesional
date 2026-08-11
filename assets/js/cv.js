// ─── Protección de ruta ──────────────────────────────────────────────────────

if (Sesion.obtenerRol() !== 'empleado') {
    window.location.href = 'login.html';
}

const perfilIdGuardado = Sesion.obtenerPerfilId();

// ─── Referencias a elementos ─────────────────────────────────────────────────

const formPerfil       = document.getElementById('formPerfil');
const bloqueFormulario  = document.getElementById('bloqueFormulario');
const bloquePerfil      = document.getElementById('bloquePerfil');
const datosPerfil       = document.getElementById('datosPerfil');
const listaPostulaciones = document.getElementById('listaPostulaciones');

// ─── Al cargar: si ya hay un perfil guardado, mostrarlo directamente ────────

document.addEventListener('DOMContentLoaded', async () => {
    if (perfilIdGuardado) {
        await cargarPerfilExistente();
    }
});

async function cargarPerfilExistente() {
    try {
        const perfil = await PerfilesAPI.obtener(perfilIdGuardado);
        mostrarPerfil(perfil);
        await cargarPostulaciones(perfil.id);
    } catch (error) {
        // El perfil guardado ya no existe en la base; limpiar sesión local
        Sesion.guardarPerfilId('');
    }
}

// ─── Envío del formulario ────────────────────────────────────────────────────

formPerfil.addEventListener('submit', async function (e) {
    e.preventDefault();

    const datos = {
        nombre_apellido:   document.getElementById('nombreApellido').value.trim(),
        fecha_nacimiento:  document.getElementById('fechaNacimiento').value,
        domicilio:         document.getElementById('domicilio').value.trim(),
        aptitudes:         document.getElementById('aptitudes').value.trim(),
        experiencias:      document.getElementById('experiencias').value.trim()
    };

    const boton = formPerfil.querySelector('button[type="submit"]');
    boton.disabled = true;
    boton.textContent = 'Guardando...';

    try {
        const perfilCreado = await PerfilesAPI.crear(datos);
        Sesion.guardarPerfilId(perfilCreado.id);

        mostrarPerfil(perfilCreado);
        await cargarPostulaciones(perfilCreado.id);
        mostrarAviso('Perfil guardado correctamente.');
    } catch (error) {
        alert('No se pudo guardar el perfil: ' + error.message);
    } finally {
        boton.disabled = false;
        boton.textContent = 'Guardar perfil';
    }
});

// ─── Mostrar el perfil ya cargado ────────────────────────────────────────────

function mostrarPerfil(perfil) {
    bloqueFormulario.classList.add('d-none');
    bloquePerfil.classList.remove('d-none');

    const fecha = new Date(perfil.fecha_nacimiento + 'T00:00:00');
    const fechaFormateada = fecha.toLocaleDateString('es-AR');

    datosPerfil.innerHTML = `
        <h4>${perfil.nombre_apellido}</h4>
        <p class="text-muted mb-3">Nacimiento: ${fechaFormateada} · ${perfil.domicilio}</p>

        <h6>Aptitudes</h6>
        <p>${perfil.aptitudes}</p>

        <h6>Experiencias</h6>
        <p>${perfil.experiencias}</p>
    `;
}

// ─── Postulaciones del empleado ──────────────────────────────────────────────

async function cargarPostulaciones(perfilId) {
    listaPostulaciones.innerHTML = '<p class="text-muted">Cargando...</p>';

    try {
        const postulaciones = await PostulacionesAPI.porPerfil(perfilId);

        if (postulaciones.length === 0) {
            listaPostulaciones.innerHTML = `
                <p class="text-muted">
                    Todavía no te postulaste a ninguna oferta.
                    Andá al mapa para ver las ofertas disponibles.
                </p>`;
            return;
        }

        listaPostulaciones.innerHTML = postulaciones.map(p => `
            <div class="card postulacion-card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${p.Oferta.puesto}</h6>
                            <p class="text-muted mb-1">${p.Oferta.empresa} · ${p.Oferta.modalidad}</p>
                        </div>
                        <span class="badge estado-badge estado-${p.estado}">${p.estado}</span>
                    </div>
                </div>
            </div>
        `).join('');

    } catch (error) {
        listaPostulaciones.innerHTML =
            '<p class="text-danger">No se pudieron cargar las postulaciones.</p>';
    }
}

// ─── Aviso flotante ──────────────────────────────────────────────────────────

function mostrarAviso(mensaje) {
    const aviso = document.createElement('div');
    aviso.className = 'aviso-flotante alert alert-success shadow';
    aviso.textContent = mensaje;
    document.body.appendChild(aviso);

    setTimeout(() => aviso.remove(), 3000);
}

// ─── Cerrar sesión ───────────────────────────────────────────────────────────

document.getElementById('btnCerrarSesion').addEventListener('click', () => {
    Sesion.cerrar();
    window.location.href = 'login.html';
});
