const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Postulacion = sequelize.define('Postulacion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    estado: {
        type: DataTypes.ENUM('Pendiente', 'Visto', 'Contactado', 'Rechazado'),
        allowNull: false,
        defaultValue: 'Pendiente'
    }
}, {
    tableName: 'postulaciones',
    indexes: [
        {
            unique: true,
            fields: ['perfil_id', 'oferta_id']
        }
    ]
});

module.exports = Postulacion;
