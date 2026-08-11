// ─── Protección de ruta ──────────────────────────────────────────────────────

if (Sesion.obtenerRol() !== 'empleador') {
    window.location.href = 'login.html';
}

// ─── Referencias ──────────────────────────────────────────────────────────

const listaOfertas      = document.getElementById('listaOfertas');
const filtroModalidad   = document.getElementById('filtroModalidad');
const panelPostulantes  = document.getElementById('panelPostulantes');
const tituloOfertaActiva = document.getElementById('tituloOfertaActiva');

let ofertaSeleccionadaId = null;

// ─── Carga inicial ────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    cargarOfertas();
});

filtroModalidad.addEventListener('change', () => {
    cargarOfertas(filtroModalidad.value || null);
});

// ─── Listado de ofertas ──────────────────────────────────────────────────────

async function cargarOfertas(modalidad = null) {
    listaOfertas.innerHTML = '<p class="text-muted p-3">Cargando ofertas...</p>';

    try {
        const ofertas = await OfertasAPI.listar(modalidad);

        if (ofertas.length === 0) {
            listaOfertas.innerHTML = '<p class="text-muted p-3">No hay ofertas publicadas todavía.</p>';
            return;
        }

        listaOfertas.innerHTML = ofertas.map(o => `
            <div class="list-group-item oferta-item" onclick="seleccionarOferta(${o.id}, '${escaparTexto(o.puesto)}')">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${o.puesto}</h6>
                        <p class="text-muted mb-1 small">${o.empresa}</p>
                    </div>
                    <span class="badge badge-modalidad-${o.modalidad}">${o.modalidad}</span>
                </div>
            </div>
        `).join('');

    } catch (error) {
        listaOfertas.innerHTML =
            `<p class="text-danger p-3">No se pudo conectar con el servidor: ${error.message}</p>`;
    }
}

function escaparTexto(texto) {
    return texto.replace(/'/g, "\\'");
}

// ─── Selección de oferta -> mostrar postulantes ─────────────────────────────

async function seleccionarOferta(ofertaId, puesto) {
    ofertaSeleccionadaId = ofertaId;

    // Resaltar visualmente la oferta activa
    document.querySelectorAll('.oferta-item').forEach(el => el.classList.remove('activa'));
    event.currentTarget.classList.add('activa');

    tituloOfertaActiva.textContent = `Postulantes a: ${puesto}`;
    panelPostulantes.innerHTML = '<p class="text-muted">Cargando postulantes...</p>';

    try {
        const postulaciones = await OfertasAPI.postulantes(ofertaId);

        if (postulaciones.length === 0) {
            panelPostulantes.innerHTML = '<p class="text-muted">Todavía nadie se postuló a esta oferta.</p>';
            return;
        }

        panelPostulantes.innerHTML = postulaciones.map(p => `
            <div class="card postulante-card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${p.Perfil.nombre_apellido}</h6>
                            <p class="text-muted mb-2 small">${p.Perfil.domicilio}</p>
                        </div>
                        <span class="badge bg-secondary">${p.estado}</span>
                    </div>
                    <button class="btn btn-sm btn-outline-primary"
                            onclick='verDetalle(${JSON.stringify(p).replace(/'/g, "&apos;")})'>
                        Ver más detalles
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        panelPostulantes.innerHTML =
            `<p class="text-danger">No se pudieron cargar los postulantes: ${error.message}</p>`;
    }
}

// ─── Modal de detalle del postulante ────────────────────────────────────────

function verDetalle(postulacion) {
    const perfil = postulacion.Perfil;
    const fecha = new Date(perfil.fecha_nacimiento + 'T00:00:00').toLocaleDateString('es-AR');

    document.getElementById('detalleNombre').textContent = perfil.nombre_apellido;
    document.getElementById('detalleNacimiento').textContent = fecha;
    document.getElementById('detalleDomicilio').textContent = perfil.domicilio;
    document.getElementById('detalleAptitudes').textContent = perfil.aptitudes;
    document.getElementById('detalleExperiencias').textContent = perfil.experiencias;

    document.getElementById('selectorEstado').value = postulacion.estado;
    document.getElementById('selectorEstado').dataset.postulacionId = postulacion.id;

    // Por ahora la descarga de CV en Word/PDF queda pendiente:
    // se habilita en una próxima vuelta de la app.

    const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
    modal.show();
}

document.getElementById('selectorEstado').addEventListener('change', async function () {
    const postulacionId = this.dataset.postulacionId;
    const nuevoEstado = this.value;

    try {
        await PostulacionesAPI.cambiarEstado(postulacionId, nuevoEstado);
        // Refrescar la lista de postulantes para reflejar el cambio
        if (ofertaSeleccionadaId) {
            const oferta = await OfertasAPI.obtener(ofertaSeleccionadaId);
            await seleccionarOfertaSilencioso(ofertaSeleccionadaId, oferta.puesto);
        }
    } catch (error) {
        alert('No se pudo actualizar el estado: ' + error.message);
    }
});

// Variante sin depender de event.currentTarget (usada al refrescar tras un cambio)
async function seleccionarOfertaSilencioso(ofertaId, puesto) {
    tituloOfertaActiva.textContent = `Postulantes a: ${puesto}`;
    const postulaciones = await OfertasAPI.postulantes(ofertaId);

    panelPostulantes.innerHTML = postulaciones.map(p => `
        <div class="card postulante-card mb-3">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${p.Perfil.nombre_apellido}</h6>
                        <p class="text-muted mb-2 small">${p.Perfil.domicilio}</p>
                    </div>
                    <span class="badge bg-secondary">${p.estado}</span>
                </div>
                <button class="btn btn-sm btn-outline-primary"
                        onclick='verDetalle(${JSON.stringify(p).replace(/'/g, "&apos;")})'>
                    Ver más detalles
                </button>
            </div>
        </div>
    `).join('');
}

// ─── Cerrar sesión ───────────────────────────────────────────────────────────

document.getElementById('btnCerrarSesion').addEventListener('click', () => {
    Sesion.cerrar();
    window.location.href = 'login.html';
});
