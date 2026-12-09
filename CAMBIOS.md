# Cambios para la BD nacional (comunidad_nacional.sql)

- Todo usuario pertenece a una comunidad: `id_comunidad` va en el JWT. Hay que volver a iniciar sesión.
- Administrador: ve y gestiona TODA su comunidad. Vocero: solo su calle.
- Nuevos endpoints públicos: GET /api/estados, /municipios?estado=, /parroquias?municipio=, /comunidades?parroquia=, /comunidades/:id
- Públicos ahora piden la comunidad: GET /api/comunicados?comunidad=ID[&voceria=ID], GET /api/avisos?comunidad=ID
- Login responde { token, rol, id_comunidad }
- .env: DATABASE_URL ahora sí se usa (connectionString)

# Parte 2: jerarquía (superadmin → admin regional → admin de comunidad → vocero)

BD:
- Nuevo: `region` (9 regiones) y `estado.id_region`. La asignación estado→región está en los UPDATE de
  comunidad_nacional.sql (Barinas y Portuguesa cambian según la fuente; ajústalo con tu profe).
- `usuario.id_comunidad` ya no es obligatorio; nuevo `usuario.id_region`. Roles: superadmin, admin_regional,
  administrador, vocero, habitante.
- Nueva tabla `solicitud_comunidad`.
- Si ya cargaste la BD: corre `migracion_regiones.sql` (no borra datos). Si no: corre `comunidad_nacional.sql` completo.

Usuarios de prueba: superadmin/super123, regional_co/regional123 (Lara), regional_zu/regional123 (Zulia),
admin/admin123 (comunidad 1), admin2/admin123 (comunidad 2), vocero1/vocero123.

Endpoints nuevos:
- Públicos: POST /api/solicitudes-comunidad, GET /api/solicitudes-comunidad/estado?cedula=
- Regional/super: GET /api/regional/solicitudes, PATCH /api/regional/solicitudes/:id/aprobar|rechazar,
  GET /api/regional/comunidades
- Solo super: GET /api/super/regiones, GET|POST /api/super/regionales, PATCH /api/super/regionales/:id/activo
- Aprobar una solicitud crea la comunidad y su administrador (usuario = cédula, clave temporal que devuelve la API).
- Login responde { token, rol, id_comunidad, id_region }
