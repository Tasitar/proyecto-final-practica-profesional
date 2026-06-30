-- ════════════════════════════════════════════════════════════
-- Script de referencia: Tablón de Empleo
-- Nota: Si usás Sequelize con sync({alter:true}), NO necesitás
-- correr este script — el server.js crea las tablas solo.
-- Usalo solo si preferís crear la base a mano en phpMyAdmin.
-- ════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS tablon_empleo
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE tablon_empleo;

-- ───────────────────────────────────────────
-- Tabla: perfiles (CV de empleados)
-- ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS perfiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_apellido VARCHAR(150) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    domicilio VARCHAR(255) NOT NULL,
    aptitudes TEXT NOT NULL,
    experiencias TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ───────────────────────────────────────────
-- Tabla: ofertas (publicadas por empleadores en el mapa)
-- ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ofertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    puesto VARCHAR(150) NOT NULL,
    empresa VARCHAR(150) NOT NULL,
    modalidad ENUM('Presencial', 'Remoto', 'Híbrido') NOT NULL DEFAULT 'Presencial',
    descripcion TEXT NOT NULL,
    latitud DECIMAL(10, 7) NOT NULL,
    longitud DECIMAL(10, 7) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ───────────────────────────────────────────
-- Tabla: postulaciones (relación perfil <-> oferta)
-- ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS postulaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    perfil_id INT NOT NULL,
    oferta_id INT NOT NULL,
    estado ENUM('Pendiente', 'Visto', 'Contactado', 'Rechazado') NOT NULL DEFAULT 'Pendiente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_postulacion_perfil
        FOREIGN KEY (perfil_id) REFERENCES perfiles(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_postulacion_oferta
        FOREIGN KEY (oferta_id) REFERENCES ofertas(id)
        ON DELETE CASCADE,

    -- Evita que un perfil se postule dos veces a la misma oferta
    CONSTRAINT uq_perfil_oferta UNIQUE (perfil_id, oferta_id)
) ENGINE=InnoDB;
