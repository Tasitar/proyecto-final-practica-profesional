const express = require('express');
const router = express.Router();
const { Oferta, Postulacion, Perfil } = require('../models');

// GET /api/ofertas -> listar todas (con filtro opcional por modalidad)
router.get('/', async (req, res) => {
    try {
        const { modalidad } = req.query;
        const where = modalidad ? { modalidad } : {};

        const ofertas = await Oferta.findAll({
            where,
            order: [['createdAt', 'DESC']]
        });

        res.json(ofertas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/ofertas/:id -> obtener una oferta
router.get('/:id', async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        res.json(oferta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/ofertas/:id/postulantes -> listado de postulantes a una oferta
router.get('/:id/postulantes', async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });

        const postulaciones = await Postulacion.findAll({
            where: { oferta_id: req.params.id },
            include: [{ model: Perfil }],
            order: [['createdAt', 'DESC']]
        });

        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/ofertas -> crear oferta (desde el mapa)
router.post('/', async (req, res) => {
    try {
        const { puesto, empresa, modalidad, descripcion, latitud, longitud } = req.body;

        if (!puesto || !empresa || !descripcion || latitud === undefined || longitud === undefined) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }

        const nuevaOferta = await Oferta.create({
            puesto, empresa, modalidad, descripcion, latitud, longitud
        });

        res.status(201).json(nuevaOferta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/ofertas/:id
router.delete('/:id', async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });

        await oferta.destroy();
        res.json({ mensaje: 'Oferta eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
