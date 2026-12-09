DROP VIEW IF EXISTS v_habitante_clase;
DROP TABLE IF EXISTS necesidad, postulacion, comunicado, registro_servicio,
                     censo, usuario, habitante, vivienda, calle, voceria CASCADE;
					 
CREATE TABLE voceria (
  id_voceria SERIAL PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL,
  icono VARCHAR(30),
  activa BOOLEAN DEFAULT TRUE
);

CREATE TABLE calle (
  id_calle SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  sector VARCHAR(80)
);

CREATE TABLE vivienda (
  id_vivienda SERIAL PRIMARY KEY,
  id_calle INT NOT NULL REFERENCES calle(id_calle),
  numero VARCHAR(20) NOT NULL,
  tipo VARCHAR(30)
);

CREATE TABLE habitante (
  id_habitante SERIAL PRIMARY KEY,
  id_vivienda INT NOT NULL REFERENCES vivienda(id_vivienda),
  cedula VARCHAR(15) UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  fecha_nacimiento DATE NOT NULL
);

CREATE TABLE usuario (
  id_usuario SERIAL PRIMARY KEY,
  id_habitante INT REFERENCES habitante(id_habitante),
  id_calle INT REFERENCES calle(id_calle),
  id_voceria INT REFERENCES voceria(id_voceria),
  usuario VARCHAR(40) UNIQUE NOT NULL,
  clave CHAR(32) NOT NULL,
  rol VARCHAR(15) NOT NULL
    CHECK (rol IN ('administrador','vocero','habitante')),
  activo BOOLEAN DEFAULT TRUE
);

CREATE TABLE censo (
  id_censo SERIAL PRIMARY KEY,
  id_vivienda INT NOT NULL REFERENCES vivienda(id_vivienda),
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  fecha DATE DEFAULT CURRENT_DATE
);

CREATE TABLE registro_servicio (
  id_registro SERIAL PRIMARY KEY,
  id_vivienda INT NOT NULL REFERENCES vivienda(id_vivienda),
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  tipo VARCHAR(20) CHECK (tipo IN ('gas','alimento')),
  fecha DATE DEFAULT CURRENT_DATE
);

CREATE TABLE necesidad (
  id_necesidad SERIAL PRIMARY KEY,
  id_vivienda INT NOT NULL REFERENCES vivienda(id_vivienda),
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  id_voceria INT REFERENCES voceria(id_voceria),
  descripcion TEXT NOT NULL,
  estado VARCHAR(15) DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente','atendida')),
  fecha DATE DEFAULT CURRENT_DATE
);

CREATE TABLE comunicado (
  id_comunicado SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
  id_voceria INT REFERENCES voceria(id_voceria),
  titulo VARCHAR(120) NOT NULL,
  contenido TEXT NOT NULL,
  fecha_actividad DATE,
  fecha TIMESTAMP DEFAULT NOW()
);

CREATE TABLE postulacion (
  id_postulacion SERIAL PRIMARY KEY,
  id_habitante INT NOT NULL REFERENCES habitante(id_habitante),
  motivo TEXT,
  estado VARCHAR(15) DEFAULT 'pendiente',
  fecha DATE DEFAULT CURRENT_DATE
);


CREATE VIEW v_habitante_clase AS
SELECT *, CASE
  WHEN AGE(fecha_nacimiento) < INTERVAL '18 years' THEN 'niño'
  WHEN AGE(fecha_nacimiento) >= INTERVAL '60 years' THEN 'adulto mayor'
  ELSE 'mayor de edad' END AS clase
FROM habitante;


INSERT INTO voceria (nombre, icono) VALUES
  ('Gas', 'gas'),
  ('Comida', 'comida'),
  ('Salud', 'salud'),
  ('Deporte', 'deporte');

INSERT INTO calle (nombre, sector) VALUES
  ('Calle 1', 'Sector Norte'),
  ('Calle 2', 'Sector Sur');

INSERT INTO vivienda (id_calle, numero, tipo) VALUES
  (1, '1-A', 'casa'),
  (1, '1-B', 'apartamento'),
  (2, '2-A', 'casa');

INSERT INTO habitante (id_vivienda, cedula, nombres, fecha_nacimiento) VALUES
  (1, '12345678', 'Juan Pérez', '1985-03-12'),
  (1, '23456789', 'María Pérez', '2012-07-20'),
  (2, '3456789', 'Pedro Gómez', '1950-11-05'),
  (3, '14567890', 'Ana Rodríguez', '1992-01-30');

INSERT INTO usuario (id_habitante, id_calle, id_voceria, usuario, clave, rol) VALUES
  (NULL, NULL, NULL, 'admin', md5('admin123'), 'administrador'),
  (1, 1, 1, 'vocero1', md5('vocero123'), 'vocero'),
  (4, NULL, NULL, 'ana', md5('ana123'), 'habitante');

INSERT INTO censo (id_vivienda, id_usuario) VALUES (1, 2), (2, 2);

INSERT INTO registro_servicio (id_vivienda, id_usuario, tipo) VALUES (1, 2, 'gas');

INSERT INTO necesidad (id_vivienda, id_usuario, id_voceria, descripcion) VALUES
  (1, 2, 1, 'Necesitan bombona de gas'),
  (2, 2, 3, 'Adulto mayor necesita medicinas');

INSERT INTO comunicado (id_usuario, id_voceria, titulo, contenido, fecha_actividad) VALUES
  (2, 1, 'Llegada del gas', 'El camión del gas llega el sábado a las 8 am.', '2026-12-05');

INSERT INTO postulacion (id_habitante, motivo) VALUES
  (4, 'Quiero ser vocera de la Calle 2');