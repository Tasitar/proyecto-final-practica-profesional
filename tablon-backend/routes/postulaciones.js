const express = require('express');
const router = express.Router();
const { Postulacion, Perfil, Oferta } = require('../models');

// GET /api/postulaciones?perfil_id=X -> "a que ofertas me postule" (vista empleado)
router.get('/', async (req, res) => {
    try {
        const { perfil_id, oferta_id } = req.query;
        const where = {};
        if (perfil_id) where.perfil_id = perfil_id;
        if (oferta_id) where.oferta_id = oferta_id;

        const postulaciones = await Postulacion.findAll({
            where,
            include: [{ model: Perfil }, { model: Oferta }],
            order: [['createdAt', 'DESC']]
        });

        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/postulaciones -> el empleado aplica a una oferta desde el mapa
router.post('/', async (req, res) => {
    try {
        const { perfil_id, oferta_id } = req.body;

        if (!perfil_id || !oferta_id) {
            return res.status(400).json({ error: 'perfil_id y oferta_id son obligatorios' });
        }

        // Evitar postulación duplicada a la misma oferta
        const existente = await Postulacion.findOne({ where: { perfil_id, oferta_id } });
        if (existente) {
            return res.status(409).json({ error: 'Ya te postulaste a esta oferta' });
        }

        const nueva = await Postulacion.create({ perfil_id, oferta_id });
        res.status(201).json(nueva);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/postulaciones/:id -> empleador cambia el estado (Visto, Contactado, Rechazado)
router.put('/:id', async (req, res) => {
    try {
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });

        const { estado } = req.body;
        await postulacion.update({ estado });
        res.json(postulacion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/postulaciones/:id -> el empleado retira su postulación
router.delete('/:id', async (req, res) => {
    try {
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });

        await postulacion.destroy();
        res.json({ mensaje: 'Postulación eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
