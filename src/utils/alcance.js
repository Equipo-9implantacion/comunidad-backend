// Alcance por rol:
//  - superadmin:     todo el país
//  - admin_regional: las comunidades de su región
//  - administrador:  su comunidad completa (id_comunidad viene en el token)
//  - vocero:         solo su calle
const comunidadDe = u => u.id_comunidad;
const calleFiltro = u => (u.rol === 'vocero' ? (u.id_calle || -1) : null);
const voceriaFiltro = u => (u.rol === 'vocero' ? u.id_voceria : null);
// null = sin filtro (superadmin ve todas las regiones)
const regionFiltro = u => (u.rol === 'admin_regional' ? u.id_region : null);

module.exports = { comunidadDe, calleFiltro, voceriaFiltro, regionFiltro };
