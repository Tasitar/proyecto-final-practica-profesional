// ─── Protección de ruta ──────────────────────────────────────────────────────
// El mapa lo puede ver cualquiera (empleado para postularse, empleador para publicar),
// pero si no eligió rol todavía, lo mandamos al login.

if (!Sesion.obtenerRol()) {
    window.location.href = 'login.html';
}

const esEmpleador = Sesion.obtenerRol() === 'empleador';
const esEmpleado  = Sesion.obtenerRol() === 'empleado';

// ─── MAPA ───────────────────────────────────────────────────────────────────

const mapa = L.map('mapa').setView([-26.1849, -58.1731], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(mapa);


// ─── ESTADO ─────────────────────────────────────────────────────────────────

let coordSeleccionada = null;
let marcadorTemporal  = null;


// ─── COLORES POR MODALIDAD ───────────────────────────────────────────────────

const colores = {
    'Presencial': '#0d6efd',
    'Remoto':     '#198754',
    'Híbrido':    '#fd7e14'
};

function colorDeModalidad(modalidad) {
    return colores[modalidad] ?? '#6c757d';
}


// ─── Mostrar/ocultar el formulario según el rol ─────────────────────────────
// Solo el empleador publica ofertas. El empleado solo ve el mapa y aplica.

document.addEventListener('DOMContentLoaded', () => {
    const panelFormulario = document.getElementById('panelFormulario');
    const avisoEmpleado    = document.getElementById('avisoEmpleado');

    if (esEmpleador) {
        panelFormulario.classList.remove('d-none');
        avisoEmpleado.classList.add('d-none');
    } else {
        panelFormulario.classList.add('d-none');
        avisoEmpleado.classList.remove('d-none');
    }

    cargarOfertasExistentes();
});


// ─── Cargar ofertas ya publicadas al abrir el mapa ──────────────────────────

async function cargarOfertasExistentes() {
    try {
        const ofertas = await OfertasAPI.listar();
        ofertas.forEach(oferta => publicarEnMapa(oferta));
    } catch (error) {
        console.error('No se pudieron cargar las ofertas:', error.message);
    }
}


// ─── CLICK EN EL MAPA (solo tiene sentido para el empleador) ───────────────

mapa.on('click', function (e) {
    if (!esEmpleador) return;

    const { lat, lng } = e.latlng;
    coordSeleccionada = { lat, lng };

    if (marcadorTemporal) {
        mapa.removeLayer(marcadorTemporal);
    }

    marcadorTemporal = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#6c757d',
        fillColor: '#adb5bd',
        fillOpacity: 0.8,
        weight: 2
    }).addTo(mapa);

    marcadorTemporal.bindPopup(' Ubicación seleccionada').openPopup();

    const inputUbicacion = document.getElementById('ubicacion');
    inputUbicacion.value = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
    inputUbicacion.classList.add('seleccionada');
});


// ─── FORMULARIO: publicar oferta (empleador) ────────────────────────────────

const formOferta = document.getElementById('formOferta');

if (formOferta) {
    formOferta.addEventListener('submit', async function (e) {
        e.preventDefault();

        if (!coordSeleccionada) {
            alert('Por favor, seleccioná un punto en el mapa antes de publicar.');
            return;
        }

        const datos = {
            puesto:      document.getElementById('puesto').value.trim(),
            empresa:     document.getElementById('empresa').value.trim(),
            modalidad:   document.getElementById('modalidad').value,
            descripcion: document.getElementById('descripcion').value.trim(),
            latitud:     coordSeleccionada.lat,
            longitud:    coordSeleccionada.lng
        };

        const boton = this.querySelector('button[type="submit"]');
        boton.disabled = true;
        boton.textContent = 'Publicando...';

        try {
            const ofertaCreada = await OfertasAPI.crear(datos);
            publicarEnMapa(ofertaCreada);

            this.reset();
            coordSeleccionada = null;

            if (marcadorTemporal) {
                mapa.removeLayer(marcadorTemporal);
                marcadorTemporal = null;
            }

            const inputUbicacion = document.getElementById('ubicacion');
            inputUbicacion.value = 'Seleccione un punto en el mapa';
            inputUbicacion.classList.remove('seleccionada');

            mostrarToast(` Oferta "${ofertaCreada.puesto}" publicada correctamente.`);
        } catch (error) {
            alert('No se pudo publicar la oferta: ' + error.message);
        } finally {
            boton.disabled = false;
            boton.textContent = 'Publicar Oferta';
        }
    });
}


// ─── PUBLICAR OFERTA EN EL MAPA (lectura, para ambos roles) ─────────────────

function publicarEnMapa(oferta) {
    const color = colorDeModalidad(oferta.modalidad);

    L.circle([oferta.latitud, oferta.longitud], {
        color:       color,
        fillColor:   color,
        fillOpacity: 0.15,
        radius:      300,
        weight:      1.5
    }).addTo(mapa);

    const marcador = L.circleMarker([oferta.latitud, oferta.longitud], {
        radius:      10,
        color:       color,
        fillColor:   color,
        fillOpacity: 0.9,
        weight:      2
    }).addTo(mapa);

    const botonAplicar = esEmpleado
        ? `<button class="btn btn-sm btn-success w-100 mt-2" onclick="aplicarAOferta(${oferta.id})">
               Aplicar a este empleo
           </button>`
        : '';

    const popupHTML = `
        <div class="oferta-popup">
            <h6>${oferta.puesto}</h6>
            <p><strong> Empresa:</strong> ${oferta.empresa}</p>
            <p><strong> Descripción:</strong> ${oferta.descripcion}</p>
            <span class="badge" style="background-color:${color}">
                ${oferta.modalidad}
            </span>
            ${botonAplicar}
        </div>`;

    marcador.bindPopup(popupHTML);
}


// ─── APLICAR A UNA OFERTA (empleado) ─────────────────────────────────────────

async function aplicarAOferta(ofertaId) {
    const perfilId = Sesion.obtenerPerfilId();

    if (!perfilId) {
        alert('Primero tenés que cargar tu perfil / CV antes de postularte.');
        window.location.href = 'cv.html';
        return;
    }

    try {
        await PostulacionesAPI.crear(perfilId, ofertaId);
        mostrarToast(' Te postulaste correctamente a esta oferta.');
        mapa.closePopup();
    } catch (error) {
        if (error.message.includes('Ya te postulaste')) {
            mostrarToast('Ya te habías postulado a esta oferta.');
        } else {
            alert('No se pudo enviar la postulación: ' + error.message);
        }
    }
}


// ─── TOAST SIMPLE ────────────────────────────────────────────────────────────

function mostrarToast(mensaje) {
    const toast = document.createElement('div');
    toast.textContent = mensaje;
    Object.assign(toast.style, {
        position:     'fixed',
        bottom:       '24px',
        left:         '50%',
        transform:    'translateX(-50%)',
        background:   '#198754',
        color:        '#fff',
        padding:      '10px 20px',
        borderRadius: '6px',
        fontSize:     '0.9rem',
        zIndex:       9999,
        boxShadow:    '0 4px 12px rgba(0,0,0,0.2)',
        transition:   'opacity 0.4s'
    });
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 400);
    }, 2800);
}
