const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Oferta = sequelize.define('Oferta', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    puesto: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    empresa: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    modalidad: {
        type: DataTypes.ENUM('Presencial', 'Remoto', 'Híbrido'),
        allowNull: false,
        defaultValue: 'Presencial'
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    latitud: {
        type: DataTypes.DECIMAL(10, 7),
        allowNull: false
    },
    longitud: {
        type: DataTypes.DECIMAL(10, 7),
        allowNull: false
    }
}, {
    tableName: 'ofertas'
});

module.exports = Oferta;
