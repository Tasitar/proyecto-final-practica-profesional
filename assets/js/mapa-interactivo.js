// ─── MAPA ───────────────────────────────────────────────────────────────────
 
const mapa = L.map('mapa').setView([-26.1849, -58.1731], 13);
 
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(mapa);
 
 
// ─── ESTADO ─────────────────────────────────────────────────────────────────
 
let coordSeleccionada = null;   // { lat, lng }
let marcadorTemporal  = null;   // marcador del click actual
const ofertas = [];             // lista de ofertas publicadas
 
 
// ─── COLORES POR MODALIDAD ───────────────────────────────────────────────────
 
const colores = {
    'Presencial': '#0d6efd',
    'Remoto':     '#198754',
    'Híbrido':    '#fd7e14'
};
 
function colorDeModalidad(modalidad) {
    return colores[modalidad] ?? '#6c757d';
}
 
 
// ─── CLICK EN EL MAPA ───────────────────────────────────────────────────────
 
mapa.on('click', function (e) {
    const { lat, lng } = e.latlng;
    coordSeleccionada = { lat, lng };
 
    // Eliminar marcador temporal anterior
    if (marcadorTemporal) {
        mapa.removeLayer(marcadorTemporal);
    }
 
    // Agregar nuevo marcador temporal (pin gris)
    marcadorTemporal = L.circleMarker([lat, lng], {
        // radius: 8,
        color: '#6c757d',
        fillColor: '#adb5bd',
        fillOpacity: 0.8,
        weight: 2
    }).addTo(mapa);
 
    marcadorTemporal.bindPopup(' Ubicación seleccionada').openPopup();
 
    // Actualizar campo de texto
    const inputUbicacion = document.getElementById('ubicacion');
    inputUbicacion.value = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
    inputUbicacion.classList.add('seleccionada');
});
 
 
// ─── FORMULARIO ─────────────────────────────────────────────────────────────
 
document.getElementById('formOferta').addEventListener('submit', function (e) {
    e.preventDefault();
 
    // Validar que se haya seleccionado una ubicación
    if (!coordSeleccionada) {
        alert('Por favor, seleccioná un punto en el mapa antes de publicar.');
        return;
    }
 
    const puesto      = document.getElementById('puesto').value.trim();
    const empresa     = document.getElementById('empresa').value.trim();
    const modalidad   = document.getElementById('modalidad').value;
    const descripcion = document.getElementById('descripcion').value.trim();
    const { lat, lng } = coordSeleccionada;
 
    // Guardar oferta
    const oferta = { puesto, empresa, modalidad, descripcion, lat, lng };
    ofertas.push(oferta);
 
    // Publicar en el mapa
    publicarEnMapa(oferta);
 
    // Limpiar formulario y estado
    this.reset();
    coordSeleccionada = null;
 
    if (marcadorTemporal) {
        mapa.removeLayer(marcadorTemporal);
        marcadorTemporal = null;
    }
 
    const inputUbicacion = document.getElementById('ubicacion');
    inputUbicacion.value = 'Seleccione un punto en el mapa';
    inputUbicacion.classList.remove('seleccionada');
 
    // Feedback visual breve
    mostrarToast(` Oferta "${puesto}" publicada correctamente.`);
});
 
 
// ─── PUBLICAR OFERTA EN EL MAPA ─────────────────────────────────────────────
 
function publicarEnMapa(oferta) {
    const color = colorDeModalidad(oferta.modalidad);
 
    // Círculo de zona
    L.circle([oferta.lat, oferta.lng], {
        color:       color,
        fillColor:   color,
        fillOpacity: 0.15,
        // radius:      300,
        weight:      1.5
    }).addTo(mapa);
 
    // Marcador principal
    const marcador = L.circleMarker([oferta.lat, oferta.lng], {
        // radius:      10,
        color:       color,
        fillColor:   color,
        fillOpacity: 0.9,
        weight:      2
    }).addTo(mapa);
 
    // Popup con info de la oferta
    const popupHTML = `
        <div class="oferta-popup">
            <h6>${oferta.puesto}</h6>
            <p><strong> Empresa:</strong> ${oferta.empresa}</p>
            <p><strong> Descripción:</strong> ${oferta.descripcion}</p>
            <span class="badge" style="background-color:${color}">
                ${oferta.modalidad}
            </span>
        </div>`;
 
    marcador.bindPopup(popupHTML);
 
    // Centrar mapa en la nueva oferta
    mapa.setView([oferta.lat, oferta.lng], mapa.getZoom());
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