require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const crypto = require('crypto');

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
function staff(req, res, next) {
  if (req.user.rol === 'habitante')
    return res.status(403).json({ error: 'Sin permiso' });
  next();
}
const calleFiltro = u => (u.rol === 'vocero' ? (u.id_calle || -1) : null);
const falla = (res, e) => {
  console.error(e.message);
  res.status(500).json({ error: e.message });
};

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

app.patch('/api/cuenta/clave', auth, async (req, res) => {
  try {
    const { actual, nueva } = req.body;
    if (!actual || !nueva)
      return res.status(400).json({ error: 'Completa todos los campos' });
    if (nueva.length < 4)
      return res.status(400).json({ error: 'La clave nueva debe tener al menos 4 caracteres' });

    const ok = await pool.query(
      'SELECT 1 FROM usuario WHERE id_usuario = $1 AND clave = md5($2)',
      [req.user.id_usuario, actual]
    );
    if (ok.rows.length === 0)
      return res.status(400).json({ error: 'La clave actual es incorrecta' });

    await pool.query(
      'UPDATE usuario SET clave = md5($1) WHERE id_usuario = $2',
      [nueva, req.user.id_usuario]
    );
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

app.patch('/api/usuarios/:id/clave', auth, soloAdmin, async (req, res) => {
  try {
    const { nueva } = req.body;
    if (!nueva || nueva.length < 4)
      return res.status(400).json({ error: 'La clave debe tener al menos 4 caracteres' });
    const r = await pool.query(
      `UPDATE usuario SET clave = md5($1)
       WHERE id_usuario = $2 AND rol = 'vocero'`,
      [nueva, req.params.id]
    );
    if (r.rowCount === 0)
      return res.status(404).json({ error: 'Vocero no encontrado' });
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

app.post('/api/postulaciones', async (req, res) => {
  try {
    const { cedula, id_voceria, motivo } = req.body;
    if (!cedula || !id_voceria || !motivo)
      return res.status(400).json({ error: 'Completa todos los campos' });

    const h = await pool.query(
      'SELECT id_habitante FROM habitante WHERE cedula = $1',
      [cedula.trim()]
    );
    if (h.rows.length === 0)
      return res.status(404).json({
        error: 'Esa cédula no está en el censo. Habla con el vocero de tu calle para que te registre.',
      });
    const id = h.rows[0].id_habitante;

    const yaVocero = await pool.query(
      `SELECT 1 FROM usuario
       WHERE id_habitante = $1 AND rol IN ('vocero', 'administrador')`,
      [id]
    );
    if (yaVocero.rows.length > 0)
      return res.status(400).json({ error: 'Ya tienes un usuario de vocero' });

    const pend = await pool.query(
      `SELECT 1 FROM postulacion WHERE id_habitante = $1 AND estado = 'pendiente'`,
      [id]
    );
    if (pend.rows.length > 0)
      return res.status(400).json({ error: 'Ya tienes una postulación pendiente' });

    await pool.query(
      'INSERT INTO postulacion (id_habitante, id_voceria, motivo) VALUES ($1, $2, $3)',
      [id, id_voceria, motivo]
    );
    res.status(201).json({ ok: true });
  } catch (e) { falla(res, e); }
});

app.get('/api/postulaciones/estado', async (req, res) => {
  try {
    const cedula = (req.query.cedula || '').trim();
    if (!cedula) return res.json([]);
    const r = await pool.query(
      `SELECT p.estado, p.respuesta, p.fecha, vo.nombre AS voceria
       FROM postulacion p
       JOIN habitante h ON h.id_habitante = p.id_habitante
       LEFT JOIN voceria vo ON vo.id_voceria = p.id_voceria
       WHERE h.cedula = $1
       ORDER BY p.fecha DESC, p.id_postulacion DESC
       LIMIT 3`,
      [cedula]
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.get('/api/postulaciones', auth, soloAdmin, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT p.id_postulacion, p.estado, p.motivo, p.respuesta, p.fecha,
              h.nombres, h.cedula, c.nombre AS calle, v.numero AS vivienda,
              vo.nombre AS voceria
       FROM postulacion p
       JOIN habitante h ON h.id_habitante = p.id_habitante
       JOIN vivienda v ON v.id_vivienda = h.id_vivienda
       JOIN calle c ON c.id_calle = v.id_calle
       LEFT JOIN voceria vo ON vo.id_voceria = p.id_voceria
       ORDER BY (p.estado = 'pendiente') DESC, p.fecha DESC, p.id_postulacion DESC`
    );
    res.json(r.rows);
  } catch (e) { falla(res, e); }
});

app.patch('/api/postulaciones/:id/aprobar', auth, soloAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const p = await client.query(
      `SELECT p.estado, p.id_voceria, p.id_habitante, h.cedula, v.id_calle
       FROM postulacion p
       JOIN habitante h ON h.id_habitante = p.id_habitante
       JOIN vivienda v ON v.id_vivienda = h.id_vivienda
       WHERE p.id_postulacion = $1
       FOR UPDATE OF p`,
      [req.params.id]
    );
    if (p.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Postulación no encontrada' });
    }
    const post = p.rows[0];
    if (post.estado !== 'pendiente') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Esa postulación ya fue respondida' });
    }
    if (!post.id_voceria) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'La postulación no tiene vocería' });
    }

    const temporal = crypto.randomBytes(3).toString('hex'); // ej: 9f3a1c
    const u = await client.query(
      'SELECT id_usuario, usuario, rol FROM usuario WHERE id_habitante = $1',
      [post.id_habitante]
    );
    let usuario;
    if (u.rows.length > 0) {
      if (u.rows[0].rol === 'administrador') {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Esa persona ya es administrador' });
      }
      usuario = u.rows[0].usuario;
      await client.query(
        `UPDATE usuario
         SET rol = 'vocero', id_voceria = $1, id_calle = $2,
             clave = md5($3), activo = TRUE
         WHERE id_usuario = $4`,
        [post.id_voceria, post.id_calle, temporal, u.rows[0].id_usuario]
      );
    } else {
      usuario = post.cedula;
      await client.query(
        `INSERT INTO usuario (id_habitante, id_calle, id_voceria, usuario, clave, rol)
         VALUES ($1, $2, $3, $4, md5($5), 'vocero')`,
        [post.id_habitante, post.id_calle, post.id_voceria, usuario, temporal]
      );
    }
    await client.query(
      `UPDATE postulacion SET estado = 'aprobada' WHERE id_postulacion = $1`,
      [req.params.id]
    );
    await client.query('COMMIT');
    res.json({ ok: true, usuario, clave: temporal });
  } catch (e) {
    await client.query('ROLLBACK');
    if (e.code === '23505')
      return res.status(400).json({ error: 'Ya existe un usuario con ese nombre' });
    falla(res, e);
  } finally {
    client.release();
  }
});

app.patch('/api/postulaciones/:id/rechazar', auth, soloAdmin, async (req, res) => {
  try {
    await pool.query(
      `UPDATE postulacion SET estado = 'rechazada', respuesta = $1
       WHERE id_postulacion = $2 AND estado = 'pendiente'`,
      [req.body.respuesta || null, req.params.id]
    );
    res.json({ ok: true });
  } catch (e) { falla(res, e); }
});

app.listen(3000, () => console.log('API en http://localhost:3000'));