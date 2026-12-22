// Adapta el contenido heredado de la Actividad 3 a lo que el sistema realmente hace.
module.exports = function patch(MOD) {
  const txt = (i, a, b) => { if (!MOD[i].text.includes(a)) throw new Error('patch texto ' + i + ': ' + a); MOD[i].text = MOD[i].text.replace(a, b); };
  const cell = (i, r, c, a, b) => { const v = MOD[i].rows[r][c]; if (!v.includes(a)) throw new Error('patch celda ' + i + ',' + r + ',' + c); MOD[i].rows[r][c] = v.replace(a, b); };
  const dropRows = (i, list) => { MOD[i].rows = MOD[i].rows.filter((_, k) => !list.includes(k)); };
  const dropCols = (i, list) => { MOD[i].rows = MOD[i].rows.map((r) => r.filter((_, k) => !list.includes(k))); };

  // Personas / hardware / redes del sistema de información
  cell(118, 1, 1, 'Pasajeros, administrador autorizado, revisor de reportes y transportista autorizado; el conductor participaría si se habilita el registro de ocupación.', 'Pasajeros, administrador autorizado y revisor de reportes.');
  cell(118, 5, 1, 'los dispositivos GPS quedan para una versión posterior', 'el sistema no usa dispositivos GPS propios; la ubicación del teléfono se usa solo para «Desde mi ubicación»');
  cell(118, 6, 1, 'Internet móvil o fijo y comunicación cifrada con HTTPS y TLS (RNF12).', 'Internet móvil o fijo; HTTP en el entorno local y HTTPS al desplegar (RNF12).');
  cell(118, 2, 1, ' y generar una copia de seguridad diaria', '; la copia de seguridad queda para el despliegue');

  // Actores: el transportista y el conductor no participan en el sistema construido
  dropRows(124, [4, 5]);
  txt(126, 'En el MVP interactúan el pasajero, el administrador autorizado y el revisor de reportes. El transportista autorizado se incorpora después del MVP, y el conductor solo si el piloto habilita el registro de ocupación.', 'En el sistema construido interactúan únicamente el pasajero, el administrador autorizado y el revisor de reportes. El transportista y el conductor no tienen rol en esta versión: sus funciones (proponer cambios y registrar ocupación) no se implementaron.');
  dropCols(131, [4, 5]); dropRows(131, [10, 12]);
  cell(131, 1, 0, '(CU01)*', '(CU01)');
  MOD[132].text = 'Nota. Elaboración propia. Admin. = administrador autorizado; X = función permitida; — = sin acceso. Las consultas públicas no requieren iniciar sesión.';

  // Alcance y funciones postergadas
  cell(137, 5, 2, 'Registrar unidades y su capacidad configurada; la ocupación depende de contar con datos confiables.', 'Registrar unidades con su placa, interno, capacidad y línea; la ocupación en tiempo real no se calcula.');
  MOD[143].text = '';
  MOD[139].text = MOD[139].text.replace('Las siguientes funciones quedan fuera de la primera versión', 'Las siguientes funciones quedaron fuera del sistema construido');

  // MVP
  txt(165, 'Se limita a una o dos líneas con datos validados, no requiere GPS ni conteo automático e incluye todos los requisitos Must Have (Tabla 14).', 'El sistema final carga cinco líneas activas de ejemplo, no usa GPS ni conteo automático e incluye todos los requisitos Must Have (Tabla 14).');
  cell(168, 5, 1, 'Panel con autenticación y roles, HTTPS, copia diaria y requisitos de accesibilidad y compatibilidad.', 'Panel con autenticación y roles, contraseñas con hash, diseño adaptable a teléfono y computadora; HTTPS y copia diaria quedan para el despliegue.');

  // Casos de uso
  txt(173, 'Los casos con borde punteado, CU01 y CU12, se desarrollarán después del MVP.', 'Todos los casos del diagrama están implementados en el sistema.');
  txt(178, 'Respecto de la Actividad 3, el diagrama pasa de 13 a 14 casos de uso.', 'Respecto de la Actividad 3, la versión final modela 13 casos de uso: se retiró CU12 (proponer cambios de recorrido u horario), que correspondía al transportista, y CU01 se implementó.');
  txt(178, 'CU12 reemplaza a los dos casos del transportista, que ahora propone cambios para que el administrador los apruebe; y CU14', 'y CU14');
  txt(183, 'GPS, ocupación y zonas de riesgo todavía no tienen caso de uso porque están fuera del MVP; se modelarán cuando se prioricen.', 'GPS, ocupación, zonas de riesgo y el rol de transportista no tienen caso de uso porque no forman parte del sistema construido.');
  dropRows(181, [12]);
  cell(181, 1, 3, 'Should Have', 'Should Have (implementado)');
  MOD[177].text = 'Nota. Elaboración propia con la notación UML (OMG, 2017). Diagrama ajustado al sistema final.';

  // Historias, clases, trazabilidad
  txt(187, 'por lo que se implementará después del MVP.', 'y se implementó en la versión final como planificador entre dos paradas, con un transbordo y «Desde mi ubicación».');
  txt(244, 'con 16 clases', 'con 15 clases');
  txt(244, 'tres especializaciones, Administrador, Transportista y Revisor', 'dos especializaciones, Administrador y Revisor');
  dropRows(249, [3]);
  cell(249, 11, 1, 'la placa, la capacidad máxima y el estado', 'la placa, el interno, la capacidad máxima y el estado');
  cell(249, 13, 1, 'Guarda la hora, el monto cobrado y la categoría declarada.', 'Guarda el interno del micro, la hora, el monto cobrado y la categoría declarada.');
  cell(276, 16, 2, 'CU08 (apoyo a CU12)', 'CU08');
  cell(276, 12, 1, 'Should Have', 'Should Have (implementado)');
  cell(284, 4, 1, 'Búsqueda entre origen y destino, propuestas del transportista, GPS, ocupación y zonas de riesgo.', 'Planificador de viajes con transbordo, «Desde mi ubicación» y mapa para armar rutas (se hizo durante el desarrollo).');
  cell(284, 4, 2, 'CU01, CU12 y casos por definir', 'CU01');
  cell(284, 4, 3, 'Ampliación probada con datos reales.', 'Planificador probado con los casos CP-019, CP-022 y CP-024.');
  cell(284, 4, 0, 'Incremento posterior', 'Incremento 4');
  estados(MOD);
};

// Columna "Estado final" en las tablas de requisitos (RF y RNF).
function estados(MOD) {
  const rfNo = ['RF11', 'RF12', 'RF14', 'RF15', 'RF16', 'RF17', 'RF18'];
  const rnf = { RNF03: 'No implementado', RNF04: 'No implementado', RNF05: 'No implementado', RNF06: 'No implementado', RNF07: 'No implementado', RNF08: 'No implementado', RNF12: 'Pendiente de despliegue', RNF14: 'Parcial', RNF15: 'Parcial', RNF16: 'Parcial', RNF18: 'Pendiente de despliegue', RNF19: 'No implementado' };
  MOD[99].rows = MOD[99].rows.map((r, i) => i === 0 ? [...r, 'Estado final'] : [...r, rfNo.includes(r[0]) ? 'No implementado' : 'Implementado']);
  MOD[105].rows = MOD[105].rows.map((r, i) => i === 0 ? [...r, 'Estado final'] : [...r, rnf[r[0]] || 'Cumplido']);
  MOD[100].text += ' La última columna indica el estado en la versión final: «Parcial» significa que el requisito se atendió en el diseño pero no se midió con usuarios; «Pendiente de despliegue» depende de publicar el sistema en un servidor con HTTPS y copias de seguridad.';
  MOD[106].text += ' RNF01 y RNF02 se cumplen en el entorno local (consultas casi inmediatas), pero no se midieron formalmente.';
}

