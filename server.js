require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());
const pool = new Pool();

// ===== Middlewares =====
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
function staff(req, res, next) {
  if (req.user.rol === 'habitante')
    return res.status(403).json({ error: 'Sin permiso' });
  next();
}
// Admin ve todo (null). Vocero solo su calle (-1 = no ve nada si no tiene)
const calleFiltro = u => (u.rol === 'vocero' ? (u.id_calle || -1) : null);
const falla = (res, e) => {
  console.error(e.message);
  res.status(500).json({ error: e.message });
};

// ===== LOGIN =====
app.post('/api/login', async (req, res) => {
  try {
    const { usuario, clave } = req.body;
    const r = await pool.query(
      `SELECT id_usuario, rol, id_voceria, id_calle FROM usuario
       WHERE usuario = $1 AND clave = md5($2) AND activo`,
      [usuario, clave]
    );
    if (r.rows.length === 0)
      return res.status(401).json({ error: 'Usuario o clave incorrectos' });
    const u = r.rows[0];
    const token = jwt.sign(u, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token, rol: u.rol });
  } catch (e) { falla(res, e); }
});

// ===== PÚBLICO =====
app.get('/api/vocerias', async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id_voceria, nombre, icono FROM voceria WHERE activa ORDER BY id_voceria'
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.get('/api/comunicados', async (req, res) => {
  try {
    const { voceria } = req.query;
    const r = await pool.query(
      `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
              c.urgente, v.nombre AS voceria, v.icono
       FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
       WHERE ($1::int IS NULL OR c.id_voceria = $1)
       ORDER BY c.urgente DESC, c.fecha DESC`,
      [voceria || null]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

// Avisos urgentes vigentes (para el banner de la página de inicio)
app.get('/api/avisos', async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
              v.nombre AS voceria
       FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
       WHERE c.urgente
         AND (c.fecha_actividad IS NULL OR c.fecha_actividad >= CURRENT_DATE)
       ORDER BY c.fecha_actividad NULLS LAST, c.fecha DESC
       LIMIT 5`
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});


app.get('/api/panel/comunicados', auth, staff, async (req, res) => {
  try {
    const { rol, id_voceria } = req.user;
    const r = await pool.query(
      `SELECT c.id_comunicado, c.titulo, c.contenido, c.fecha_actividad,
              c.urgente, v.nombre AS voceria
       FROM comunicado c JOIN voceria v ON v.id_voceria = c.id_voceria
       WHERE ($1::int IS NULL OR c.id_voceria = $1)
       ORDER BY c.fecha DESC`,
      [rol === 'vocero' ? id_voceria : null]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/comunicados', auth, staff, async (req, res) => {
  try {
    const { rol, id_usuario, id_voceria } = req.user;
    const { titulo, contenido, fecha_actividad, urgente } = req.body;
    const voc = rol === 'vocero' ? id_voceria : req.body.id_voceria;
    await pool.query(
      `INSERT INTO comunicado (id_usuario, id_voceria, titulo, contenido, fecha_actividad, urgente)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id_usuario, voc, titulo, contenido, fecha_actividad, !!urgente]
    );
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
})

app.delete('/api/comunicados/:id', auth, staff, async (req, res) => {
  try {
    const { rol, id_voceria } = req.user;
    await pool.query(
      `DELETE FROM comunicado
       WHERE id_comunicado = $1 AND ($2::int IS NULL OR id_voceria = $2)`,
      [req.params.id, rol === 'vocero' ? id_voceria : null]
    );
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

// ===== USUARIOS (solo admin) =====
app.get('/api/usuarios', auth, soloAdmin, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT u.id_usuario, u.usuario, u.rol, u.activo,
              u.id_voceria, v.nombre AS voceria,
              u.id_calle, c.nombre AS calle
       FROM usuario u
       LEFT JOIN voceria v ON v.id_voceria = u.id_voceria
       LEFT JOIN calle c ON c.id_calle = u.id_calle
       ORDER BY u.id_usuario`
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/usuarios', auth, soloAdmin, async (req, res) => {
  try {
    const { usuario, clave, rol, id_voceria, id_calle } = req.body;
    if (!['administrador', 'vocero'].includes(rol))
      return res.status(400).json({ error: 'Rol inválido' });
    if (rol === 'vocero' && (!id_voceria || !id_calle))
      return res.status(400).json({ error: 'El vocero necesita vocería y calle' });
    await pool.query(
      `INSERT INTO usuario (usuario, clave, rol, id_voceria, id_calle)
       VALUES ($1, md5($2), $3, $4, $5)`,
      [usuario, clave, rol,
       rol === 'vocero' ? id_voceria : null,
       rol === 'vocero' ? id_calle : null]
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === '23505')
      return res.status(400).json({ error: 'Ese usuario ya existe' });
    falla(res, e);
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
  } catch (e) { falla(res, e); }
});

app.patch('/api/usuarios/:id/voceria', auth, soloAdmin, async (req, res) => {
  try {
    const { id_voceria } = req.body;
    if (!id_voceria) return res.status(400).json({ error: 'Falta la vocería' });
    await pool.query(
      `UPDATE usuario SET id_voceria = $1
       WHERE id_usuario = $2 AND rol = 'vocero'`,
      [id_voceria, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

// ===== CALLES =====
app.get('/api/calles', auth, staff, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT id_calle, nombre, sector FROM calle
       WHERE ($1::int IS NULL OR id_calle = $1) ORDER BY id_calle`,
      [calleFiltro(req.user)]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/calles', auth, soloAdmin, async (req, res) => {
  try {
    const { nombre, sector } = req.body;
    await pool.query('INSERT INTO calle (nombre, sector) VALUES ($1, $2)', [nombre, sector]);
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
});

// ===== CENSO: viviendas =====
app.get('/api/censo/viviendas', auth, staff, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT v.id_vivienda, v.numero, v.tipo, c.nombre AS calle,
              COUNT(h.id_habitante)::int AS habitantes
       FROM vivienda v
       JOIN calle c ON c.id_calle = v.id_calle
       LEFT JOIN habitante h ON h.id_vivienda = v.id_vivienda
       WHERE ($1::int IS NULL OR v.id_calle = $1)
         AND ($2::int IS NULL OR v.id_calle = $2)
       GROUP BY v.id_vivienda, c.nombre
       ORDER BY c.nombre, v.numero`,
      [calleFiltro(req.user), req.query.calle || null]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/censo/viviendas', auth, staff, async (req, res) => {
  try {
    const { rol, id_usuario, id_calle } = req.user;
    const calle = rol === 'vocero' ? id_calle : req.body.id_calle;
    if (!calle) return res.status(400).json({ error: 'No hay calle asignada' });
    const { numero, tipo } = req.body;
    const v = await pool.query(
      `INSERT INTO vivienda (id_calle, numero, tipo)
       VALUES ($1, $2, $3) RETURNING id_vivienda`,
      [calle, numero, tipo]
    );
    await pool.query(
      'INSERT INTO censo (id_vivienda, id_usuario) VALUES ($1, $2)',
      [v.rows[0].id_vivienda, id_usuario]
    );
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
});

// ===== CENSO: habitantes =====
app.get('/api/censo/habitantes', auth, staff, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT h.id_habitante, h.cedula, h.nombres, h.fecha_nacimiento, h.clase
       FROM v_habitante_clase h
       JOIN vivienda v ON v.id_vivienda = h.id_vivienda
       WHERE h.id_vivienda = $1 AND ($2::int IS NULL OR v.id_calle = $2)
       ORDER BY h.nombres`,
      [req.query.vivienda, calleFiltro(req.user)]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/censo/habitantes', auth, staff, async (req, res) => {
  try {
    const { id_vivienda, cedula, nombres, fecha_nacimiento } = req.body;
    const ok = await pool.query(
      `SELECT 1 FROM vivienda
       WHERE id_vivienda = $1 AND ($2::int IS NULL OR id_calle = $2)`,
      [id_vivienda, calleFiltro(req.user)]
    );
    if (ok.rows.length === 0)
      return res.status(403).json({ error: 'Esa vivienda no es de tu calle' });
    await pool.query(
      `INSERT INTO habitante (id_vivienda, cedula, nombres, fecha_nacimiento)
       VALUES ($1, $2, $3, $4)`,
      [id_vivienda, cedula, nombres, fecha_nacimiento]
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === '23505')
      return res.status(400).json({ error: 'Esa cédula ya está registrada' });
    falla(res, e);
  }
});

// ===== SERVICIOS Y NECESIDADES =====
async function viviendaPermitida(id, user) {
  const r = await pool.query(
    `SELECT 1 FROM vivienda
     WHERE id_vivienda = $1 AND ($2::int IS NULL OR id_calle = $2)`,
    [id, calleFiltro(user)]
  );
  return r.rows.length > 0;
}

app.get('/api/servicios', auth, staff, async (req, res) => {
  try {
    if (!(await viviendaPermitida(req.query.vivienda, req.user)))
      return res.status(403).json({ error: 'Esa vivienda no es de tu calle' });
    const r = await pool.query(
      `SELECT s.id_registro, s.tipo, s.fecha, u.usuario AS entregado_por
       FROM registro_servicio s JOIN usuario u ON u.id_usuario = s.id_usuario
       WHERE s.id_vivienda = $1
       ORDER BY s.fecha DESC, s.id_registro DESC`,
      [req.query.vivienda]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/servicios', auth, staff, async (req, res) => {
  try {
    const { id_vivienda, tipo } = req.body;
    if (!['gas', 'alimento'].includes(tipo))
      return res.status(400).json({ error: 'Tipo inválido' });
    if (!(await viviendaPermitida(id_vivienda, req.user)))
      return res.status(403).json({ error: 'Esa vivienda no es de tu calle' });
    await pool.query(
      `INSERT INTO registro_servicio (id_vivienda, id_usuario, tipo)
       VALUES ($1, $2, $3)`,
      [id_vivienda, req.user.id_usuario, tipo]
    );
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
});

app.get('/api/necesidades', auth, staff, async (req, res) => {
  try {
    if (!(await viviendaPermitida(req.query.vivienda, req.user)))
      return res.status(403).json({ error: 'Esa vivienda no es de tu calle' });
    const r = await pool.query(
      `SELECT n.id_necesidad, n.descripcion, n.estado, n.fecha,
              v.nombre AS voceria
       FROM necesidad n LEFT JOIN voceria v ON v.id_voceria = n.id_voceria
       WHERE n.id_vivienda = $1
       ORDER BY n.estado DESC, n.fecha DESC, n.id_necesidad DESC`,
      [req.query.vivienda]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.post('/api/necesidades', auth, staff, async (req, res) => {
  try {
    const { rol, id_usuario, id_voceria } = req.user;
    const { id_vivienda, descripcion } = req.body;
    if (!(await viviendaPermitida(id_vivienda, req.user)))
      return res.status(403).json({ error: 'Esa vivienda no es de tu calle' });
    const voc = rol === 'vocero' ? id_voceria : (req.body.id_voceria || null);
    await pool.query(
      `INSERT INTO necesidad (id_vivienda, id_usuario, id_voceria, descripcion)
       VALUES ($1, $2, $3, $4)`,
      [id_vivienda, id_usuario, voc, descripcion]
    );
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
});

// Alterna pendiente <-> atendida (el vocero solo en su calle)
app.patch('/api/necesidades/:id/estado', auth, staff, async (req, res) => {
  try {
    await pool.query(
      `UPDATE necesidad n
       SET estado = CASE WHEN n.estado = 'pendiente' THEN 'atendida' ELSE 'pendiente' END
       FROM vivienda v
       WHERE n.id_necesidad = $1 AND v.id_vivienda = n.id_vivienda
         AND ($2::int IS NULL OR v.id_calle = $2)`,
      [req.params.id, calleFiltro(req.user)]
    );
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

// ===== DASHBOARD =====
app.get('/api/dashboard', auth, staff, async (req, res) => {
  try {
    const { rol, id_voceria } = req.user;
    const calle = calleFiltro(req.user);

    const [viv, clases, nec, serv, com, pend] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS total FROM vivienda
         WHERE ($1::int IS NULL OR id_calle = $1)`, [calle]),
      pool.query(
        `SELECT h.clase, COUNT(*)::int AS total
         FROM v_habitante_clase h JOIN vivienda v ON v.id_vivienda = h.id_vivienda
         WHERE ($1::int IS NULL OR v.id_calle = $1)
         GROUP BY h.clase`, [calle]),
      pool.query(
        `SELECT n.estado, COUNT(*)::int AS total
         FROM necesidad n JOIN vivienda v ON v.id_vivienda = n.id_vivienda
         WHERE ($1::int IS NULL OR v.id_calle = $1)
         GROUP BY n.estado`, [calle]),
      pool.query(
        `SELECT s.tipo, COUNT(*)::int AS total
         FROM registro_servicio s JOIN vivienda v ON v.id_vivienda = s.id_vivienda
         WHERE ($1::int IS NULL OR v.id_calle = $1)
           AND date_trunc('month', s.fecha) = date_trunc('month', CURRENT_DATE)
         GROUP BY s.tipo`, [calle]),
      pool.query(
        `SELECT COUNT(*)::int AS total FROM comunicado
         WHERE ($1::int IS NULL OR id_voceria = $1)`,
        [rol === 'vocero' ? id_voceria : null]),
      pool.query(
        `SELECT n.descripcion, v.numero, c.nombre AS calle, n.fecha
         FROM necesidad n
         JOIN vivienda v ON v.id_vivienda = n.id_vivienda
         JOIN calle c ON c.id_calle = v.id_calle
         WHERE n.estado = 'pendiente' AND ($1::int IS NULL OR v.id_calle = $1)
         ORDER BY n.fecha DESC, n.id_necesidad DESC LIMIT 5`, [calle]),
    ]);

    const c = k => clases.rows.find(x => x.clase === k)?.total || 0;
    const e = k => nec.rows.find(x => x.estado === k)?.total || 0;
    const s = k => serv.rows.find(x => x.tipo === k)?.total || 0;

    res.json({
      viviendas: viv.rows[0].total,
      habitantes: {
        ninos: c('niño'), adultos: c('mayor de edad'), mayores: c('adulto mayor'),
        total: c('niño') + c('mayor de edad') + c('adulto mayor'),
      },
      necesidades: { pendientes: e('pendiente'), atendidas: e('atendida') },
      servicios: { gas: s('gas'), alimento: s('alimento') },
      comunicados: com.rows[0].total,
      pendientes: pend.rows,
    });
  } catch (e) { falla(res, e); }
});

app.listen(3000, () => console.log('API en http://localhost:3000'));