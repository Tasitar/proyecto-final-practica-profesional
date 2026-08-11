// ─── API: Tablón de Empleo ──────────────────────────────────────────────────
// Centraliza todas las llamadas al backend (Node + Express + MySQL).
// Si cambia la URL del servidor, solo hay que tocar BASE_URL acá.

const BASE_URL = 'http://localhost:4000/api';

async function apiFetch(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });

    let data = null;
    try {
        data = await res.json();
    } catch (_) {
        // respuesta sin body (ej. algunos DELETE)
    }

    if (!res.ok) {
        const mensaje = data?.error || `Error ${res.status}`;
        throw new Error(mensaje);
    }

    return data;
}

// ─── Perfiles (CV de empleados) ─────────────────────────────────────────────

const PerfilesAPI = {
    listar: () => apiFetch('/perfiles'),
    obtener: (id) => apiFetch(`/perfiles/${id}`),
    crear: (datos) => apiFetch('/perfiles', {
        method: 'POST',
        body: JSON.stringify(datos)
    }),
    editar: (id, datos) => apiFetch(`/perfiles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(datos)
    })
};

// ─── Ofertas laborales ───────────────────────────────────────────────────────

const OfertasAPI = {
    listar: (modalidad = null) => {
        const query = modalidad ? `?modalidad=${encodeURIComponent(modalidad)}` : '';
        return apiFetch(`/ofertas${query}`);
    },
    obtener: (id) => apiFetch(`/ofertas/${id}`),
    postulantes: (id) => apiFetch(`/ofertas/${id}/postulantes`),
    crear: (datos) => apiFetch('/ofertas', {
        method: 'POST',
        body: JSON.stringify(datos)
    })
};

// ─── Postulaciones ───────────────────────────────────────────────────────────

const PostulacionesAPI = {
    porPerfil: (perfilId) => apiFetch(`/postulaciones?perfil_id=${perfilId}`),
    crear: (perfilId, ofertaId) => apiFetch('/postulaciones', {
        method: 'POST',
        body: JSON.stringify({ perfil_id: perfilId, oferta_id: ofertaId })
    }),
    cambiarEstado: (id, estado) => apiFetch(`/postulaciones/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ estado })
    }),
    eliminar: (id) => apiFetch(`/postulaciones/${id}`, { method: 'DELETE' })
};

// ─── Sesión local (qué perfil / rol está usando la app) ─────────────────────
// Esto NO es autenticación real, solo recuerda en este navegador
// qué perfil de empleado está "activo" para poder postularse.

const Sesion = {
    guardarRol(rol) {
        localStorage.setItem('tablon_rol', rol);
    },
    obtenerRol() {
        return localStorage.getItem('tablon_rol');
    },
    guardarPerfilId(id) {
        localStorage.setItem('tablon_perfil_id', id);
    },
    obtenerPerfilId() {
        return localStorage.getItem('tablon_perfil_id');
    },
    cerrar() {
        localStorage.removeItem('tablon_rol');
        localStorage.removeItem('tablon_perfil_id');
    }
};
