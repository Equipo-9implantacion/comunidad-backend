const dash = require('../models/dashboard.model');
const comunicados = require('../models/comunicado.model');
const { calleFiltro, voceriaFiltro } = require('../utils/alcance');

async function resumen(user) {
  const calle = calleFiltro(user);

  const [viviendas, clases, nec, serv, totalComunicados, pendientes] = await Promise.all([
    dash.totalViviendas(calle),
    dash.habitantesPorClase(calle),
    dash.necesidadesPorEstado(calle),
    dash.serviciosDelMes(calle),
    comunicados.contar(voceriaFiltro(user)),
    dash.ultimasPendientes(calle),
  ]);

  const c = k => clases.find(x => x.clase === k)?.total || 0;
  const e = k => nec.find(x => x.estado === k)?.total || 0;
  const s = k => serv.find(x => x.tipo === k)?.total || 0;

  return {
    viviendas,
    habitantes: {
      ninos: c('niño'), adultos: c('mayor de edad'), mayores: c('adulto mayor'),
      total: c('niño') + c('mayor de edad') + c('adulto mayor'),
    },
    necesidades: { pendientes: e('pendiente'), atendidas: e('atendida') },
    servicios: { gas: s('gas'), alimento: s('alimento') },
    comunicados: totalComunicados,
    pendientes,
  };
}

module.exports = { resumen };
