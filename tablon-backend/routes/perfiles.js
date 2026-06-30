const express = require('express');
const router = express.Router();
const { Perfil } = require('../models');

// GET /api/perfiles -> listar todos
router.get('/', async (req, res) => {
    try {
        const perfiles = await Perfil.findAll({ order: [['createdAt', 'DESC']] });
        res.json(perfiles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/perfiles/:id -> obtener uno
router.get('/:id', async (req, res) => {
    try {
        const perfil = await Perfil.findByPk(req.params.id);
        if (!perfil) return res.status(404).json({ error: 'Perfil no encontrado' });
        res.json(perfil);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/perfiles -> crear perfil (carga de CV)
router.post('/', async (req, res) => {
    try {
        const { nombre_apellido, fecha_nacimiento, domicilio, aptitudes, experiencias } = req.body;

        if (!nombre_apellido || !fecha_nacimiento || !domicilio || !aptitudes || !experiencias) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const nuevoPerfil = await Perfil.create({
            nombre_apellido,
            fecha_nacimiento,
            domicilio,
            aptitudes,
            experiencias
        });

        res.status(201).json(nuevoPerfil);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/perfiles/:id -> editar perfil
router.put('/:id', async (req, res) => {
    try {
        const perfil = await Perfil.findByPk(req.params.id);
        if (!perfil) return res.status(404).json({ error: 'Perfil no encontrado' });

        await perfil.update(req.body);
        res.json(perfil);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/perfiles/:id
router.delete('/:id', async (req, res) => {
    try {
        const perfil = await Perfil.findByPk(req.params.id);
        if (!perfil) return res.status(404).json({ error: 'Perfil no encontrado' });

        await perfil.destroy();
        res.json({ mensaje: 'Perfil eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
