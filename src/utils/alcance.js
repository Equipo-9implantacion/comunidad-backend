// Admin ve todo (null). El vocero solo su calle / su vocería.
const calleFiltro = u => (u.rol === 'vocero' ? (u.id_calle || -1) : null);
const voceriaFiltro = u => (u.rol === 'vocero' ? u.id_voceria : null);

module.exports = { calleFiltro, voceriaFiltro };
