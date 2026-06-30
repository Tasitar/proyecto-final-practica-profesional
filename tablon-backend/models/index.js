const sequelize = require('../config/database');
const Perfil = require('./Perfil');
const Oferta = require('./Oferta');
const Postulacion = require('./Postulacion');

// Un perfil puede tener muchas postulaciones
Perfil.hasMany(Postulacion, { foreignKey: 'perfil_id', onDelete: 'CASCADE' });
Postulacion.belongsTo(Perfil, { foreignKey: 'perfil_id' });

// Una oferta puede tener muchas postulaciones
Oferta.hasMany(Postulacion, { foreignKey: 'oferta_id', onDelete: 'CASCADE' });
Postulacion.belongsTo(Oferta, { foreignKey: 'oferta_id' });

module.exports = {
    sequelize,
    Perfil,
    Oferta,
    Postulacion
};
