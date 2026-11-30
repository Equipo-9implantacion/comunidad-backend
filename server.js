require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());
const pool = new Pool();

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'No autorizado' });
  }
}

function soloAdmin(req, res, next) {
  if (req.user.rol !== 'administrador')
    return res.status(403).json({ error: 'Solo el administrador' });
  next();
}

app.post('/api/login', async (req, res) => {
  try {
    const { usuario, clave } = req.body;
    const r = await pool.query(
      `SELECT id_usuario, rol, id_voceria FROM usuario
       WHERE usuario = $1 AND clave = md5($2) AND activo`,
      [usuario, clave]
    );
    if (r.rows.length === 0)
      return res.status(401).json({ error: 'Usuario o clave incorrectos' });
    const u = r.rows[0];
    const token = jwt.sign(u, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, rol: u.rol });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/vocerias', async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id_voceria, nombre, icono FROM voceria WHERE activa ORDER BY id_voceria'
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/comunicados', async (req, res) => {
  try {
    const { voceria } = req.query;
    const r = await pool.query(
      `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
              v.nombre AS voceria, v.icono
       FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
       WHERE ($1::int IS NULL OR c.id_voceria = $1)
       ORDER BY c.fecha DESC`,
      [voceria || null]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

// ===== PRIVADO: comunicados del panel =====
app.get('/api/panel/comunicados', auth, async (req, res) => {
  try {
    const { rol, id_voceria } = req.user;
    if (rol === 'habitante') return res.status(403).json({ error: 'Sin permiso' });
    const r = await pool.query(
      `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
              v.nombre AS voceria
       FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
       WHERE ($1::int IS NULL OR c.id_voceria = $1)
       ORDER BY c.fecha DESC`,
      [rol === 'vocero' ? id_voceria : null]
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/comunicados', auth, async (req, res) => {
  try {
    const { rol, id_usuario, id_voceria } = req.user;
    if (rol === 'habitante') return res.status(403).json({ error: 'Sin permiso' });
    const { titulo, contenido, fecha_actividad } = req.body;
    const voc = rol === 'vocero' ? id_voceria : req.body.id_voceria;
    await pool.query(
      `INSERT INTO comunicado (id_usuario, id_voceria, titulo, contenido, fecha_actividad)
       VALUES ($1, $2, $3, $4, $5)`,
      [id_usuario, voc, titulo, contenido, fecha_actividad]
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/comunicados/:id', auth, async (req, res) => {
  try {
    const { rol, id_voceria } = req.user;
    if (rol === 'habitante') return res.status(403).json({ error: 'Sin permiso' });
    await pool.query(
      `DELETE FROM comunicado
       WHERE id_comunicado = $1 AND ($2::int IS NULL OR id_voceria = $2)`,
      [req.params.id, rol === 'vocero' ? id_voceria : null]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/usuarios', auth, soloAdmin, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT u.id_usuario, u.usuario, u.rol, u.activo,
              u.id_voceria, v.nombre AS voceria
       FROM usuario u LEFT JOIN voceria v ON v.id_voceria = u.id_voceria
       ORDER BY u.id_usuario`
    );
    res.json(r.rows);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/usuarios', auth, soloAdmin, async (req, res) => {
  try {
    const { usuario, clave, rol, id_voceria } = req.body;
    if (!['administrador', 'vocero'].includes(rol))
      return res.status(400).json({ error: 'Rol inválido' });
    if (rol === 'vocero' && !id_voceria)
      return res.status(400).json({ error: 'El vocero necesita una vocería' });
    await pool.query(
      `INSERT INTO usuario (usuario, clave, rol, id_voceria)
       VALUES ($1, md5($2), $3, $4)`,
      [usuario, clave, rol, rol === 'vocero' ? id_voceria : null]
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === '23505')
      return res.status(400).json({ error: 'Ese usuario ya existe' });
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/usuarios/:id/activo', auth, soloAdmin, async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id_usuario)
      return res.status(400).json({ error: 'No puedes desactivarte a ti mismo' });
    await pool.query(
      'UPDATE usuario SET activo = NOT activo WHERE id_usuario = $1',
      [req.params.id]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.patch('/api/usuarios/:id/voceria', auth, soloAdmin, async (req, res) => {
  try {
    const { id_voceria } = req.body;
    if (!id_voceria)
      return res.status(400).json({ error: 'Falta la vocería' });
    await pool.query(
      `UPDATE usuario SET id_voceria = $1
       WHERE id_usuario = $2 AND rol = 'vocero'`,
      [id_voceria, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.listen(3000, () => console.log('API en http://localhost:3000'));