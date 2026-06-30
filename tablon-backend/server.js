require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const perfilesRoutes = require('./routes/perfiles');
const ofertasRoutes = require('./routes/ofertas');
const postulacionesRoutes = require('./routes/postulaciones');

const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/perfiles', perfilesRoutes);
app.use('/api/ofertas', ofertasRoutes);
app.use('/api/postulaciones', postulacionesRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ mensaje: 'API del Tablón de Empleo funcionando' });
});

const PORT = process.env.PORT || 4000;

async function iniciar() {
    try {
        await sequelize.authenticate();
        console.log('✅ Conexión a MySQL establecida correctamente.');

        // Crea las tablas si no existen (sin borrar datos existentes)
        await sequelize.sync({ alter: true });
        console.log('✅ Modelos sincronizados con la base de datos.');

        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Error al conectar con la base de datos:', error.message);
    }
}

iniciar();
