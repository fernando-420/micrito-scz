// Implementación, investigación de testeo (IMRyD), cierre y anexos.
const fs = require('fs');
const L = require('./lib');
const { body, bullet, numbered, H1, H2, H3, capTabla, capFigura, nota, tabla, figura, codigo } = L;
const { fig, tab } = require('./nuevo');
const CAP = 'C:/Users/Usuario/Documents/micrito-scz/docs/capturas/';
const SCR = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/';

/* ------------------------------------------------------------------ casos de prueba reales */
function leerPruebas() {
  const txt = fs.readFileSync(SCR + 'npmtest.txt', 'utf8').replace(/\r/g, '');
  const blocks = txt.split(/\n(?=\[CP-\d+\])/).filter((b) => b.startsWith('[CP-'));
  const cps = blocks.map((b) => {
    const l = b.split('\n');
    const m = l[0].match(/^\[(CP-\d+)\]\s*(.*)$/);
    const get = (k) => (l.find((x) => x.trim().startsWith(k)) || '').replace(/^\s*[A-Za-zñ]+\s*:\s*/, '').trim();
    return { id: m[1], titulo: m[2], entrada: get('Entrada'), esperado: get('Esperado'), obtenido: get('Obtenido'), estado: get('Estado') };
  });
  cps.sort((a, b) => a.id.localeCompare(b.id));
  const resumen = (txt.match(/Resumen:.*$/m) || [''])[0];
  return { cps, resumen, raw: txt };
}

/* ------------------------------------------------------------------ IMPLEMENTACIÓN */
function implementacion(git) {
  const estr = [
    ['Carpeta o archivo', 'Contenido'],
    ['public/', 'Sitio del pasajero (index.html, js/app.js), panel del personal (panel.html, js/panel.js), código común (js/common.js), estilos (css/app.css) e imágenes.'],
    ['src/routes/', 'Tabla de endpoints de la API REST.'],
    ['src/controllers/', 'Un controlador por área: auth, línea, parada, planificador, reporte, tarifa y micro.'],
    ['src/services/', 'Reglas de negocio y validaciones (RN-01 a RN-15).'],
    ['src/repositories/', 'Todo el SQL del sistema, con consultas parametrizadas.'],
    ['src/middlewares/ · src/utils/ · src/config/', 'Sesión y roles, manejo de errores, seguridad (scrypt) y conexión a MySQL.'],
    ['database/', 'schema.sql (estructura), seed.sql (datos de ejemplo) y mysql-setup.sql (bases y usuario).'],
    ['scripts/', 'init-db.js (crea las tablas y los datos) y mysql-start.ps1 (inicia MySQL).'],
    ['tests/run-tests.js', 'Los 25 casos de prueba funcionales.'],
    ['docs/', 'Mockups, capturas de evidencia, estado del proyecto y las fuentes de este informe.'],
  ];
  const pasos = [
    'Instalar Node.js 22 o superior, MySQL Server 8.4 y Git.',
    'Clonar el repositorio: git clone https://github.com/fernando-420/micrito-scz.git y entrar a la carpeta.',
    'Instalar las dependencias con npm install.',
    'Iniciar MySQL y, una sola vez, ejecutar database/mysql-setup.sql como usuario root para crear las bases «micrito_scz» y «micrito_scz_test» y el usuario de la aplicación.',
    'Crear las tablas y cargar los datos de ejemplo con npm run db:init.',
    'Iniciar el sistema con npm start y abrir http://localhost:3000 (sitio público) y http://localhost:3000/panel.html (panel).',
    'Ejecutar las pruebas con npm test.',
  ];
  const usuarios = [
    ['Rol', 'Correo', 'Contraseña de demostración'],
    ['Administrador autorizado', 'admin@micrito.local', 'admin123'],
    ['Revisor de reportes', 'revisor@micrito.local', 'revisor123'],
  ];
  const hitos = git.slice(-60).filter((_, i) => true);
  const gitRows = [['Commit', 'Fecha', 'Descripción'], ...git.map((g) => [g.h, g.d, g.s])];
  return [
    H1('Implementación del Sistema y Evidencias de Funcionamiento'),
    body('Este capítulo describe cómo se construyó MICRITO-SCZ y presenta las evidencias de que funciona: la estructura del código, los pasos de instalación, el algoritmo del planificador y las capturas de cada pantalla ejecutándose sobre la base de datos MySQL con los datos de ejemplo.'),
    H2('Estructura del Proyecto'),
    body('El código fuente suma cerca de 2 400 líneas de JavaScript y SQL, sin contar los estilos, organizadas por capas como se explicó en el capítulo de arquitectura (@T(estr)).'),
    ...tab('Estructura de Carpetas del Repositorio', 'estr', estr, { widths: [2700, 6326] }),
    H2('Instalación y Ejecución'),
    body('Los pasos para poner el sistema en marcha son los siguientes. El archivo README.md del repositorio los repite con los comandos exactos para Windows.'),
    ...pasos.map((p) => numbered(p, 'pasos')),
    body('Para ingresar al panel se usan los usuarios de demostración de la @T(usu). Son valores de desarrollo local y deben cambiarse antes de cualquier despliegue en internet.'),
    ...tab('Usuarios de Demostración del Panel', 'usu', usuarios, { widths: [3000, 3300, 2726] }),
    H2('Funcionamiento del Planificador de Viajes'),
    body('El planificador responde la pregunta «qué micro tomo» con tres consultas. La primera busca líneas directas: una línea activa cuya ruta contenga la parada de origen antes que la de destino en el mismo sentido (RN-09). La segunda, cuando no hay línea directa, busca un transbordo: dos líneas activas distintas que comparten una parada física, de modo que la primera va del origen a la parada compartida y la segunda de esa parada al destino; las opciones se ordenan por la cantidad total de paradas. La tercera, «Desde mi ubicación», calcula la distancia de Haversine (Sinnott, 1984) entre la posición del dispositivo y las ocho paradas más cercanas, excluyendo la parada de destino, y recomienda la línea que sale de la parada más próxima; si la parada queda a más de 2,5 km, avisa que está lejos o fuera de la zona cubierta. La ubicación se usa solo para calcular la distancia y no se guarda en el servidor.'),
    H2('Evidencias del Sitio Público'),
    body('Las siguientes capturas se tomaron del sistema en ejecución. La @F(e01) muestra la pantalla de inicio con el buscador y las líneas activas; la @F(e02), el detalle de la línea 35 con su recorrido, sus paradas y su horario; y la @F(e03), las tarifas autorizadas con su norma de respaldo.'),
    ...fig('Pantalla de Inicio del Sitio Público', 'e01', CAP + '01-inicio.png', 'Captura de pantalla de http://localhost:3000.', { maxW: 560, maxH: 560 }),
    ...fig('Detalle de la Línea 35 con Recorrido, Paradas y Horario', 'e02', CAP + '02-linea-35.png', 'Captura de pantalla del sistema. El mapa usa OpenStreetMap y el trazado sigue las calles.', { maxW: 520, maxH: 640 }),
    ...fig('Tarifas Autorizadas por Categoría de Pasajero', 'e03', CAP + '03-tarifas.png', 'Captura de pantalla del sistema. Cada valor muestra su norma de respaldo, fuente y fecha de vigencia.', { maxW: 560, maxH: 480 }),
    body('El planificador entre dos paradas muestra la línea directa cuando existe (@F(e04)) y propone transbordos cuando no hay una línea directa (@F(e05)). El reporte de cobros e incidentes se completa en un formulario (@F(e06)) y su estado se consulta con el código de seguimiento (@F(e07)). La @F(e08) muestra la adaptación a un teléfono.'),
    ...fig('Planificar un Viaje entre Dos Paradas: Línea Directa', 'e04', CAP + '04-planificar-directa.jpg', 'Captura de pantalla. Origen: Plan 3000; destino: Plaza 24 de Septiembre.', { maxW: 560, maxH: 400 }),
    ...fig('Planificar un Viaje con Transbordo', 'e05', CAP + '04b-planificar-transbordo.jpg', 'Captura de pantalla. Origen: Plan 3000; destino: Equipetrol; el sistema propone bajar en el Mercado Abasto.', { maxW: 560, maxH: 520 }),
    ...fig('Formulario de Reporte de Cobro o Incidente', 'e06', CAP + '05-reportar.png', 'Captura de pantalla del formulario con el campo de número de interno.', { maxW: 520, maxH: 640 }),
    ...fig('Seguimiento de un Reporte con su Código', 'e07', CAP + '06-seguimiento-resultado.jpg', 'Captura de pantalla. Código MSCZ-DEMO01: incidente verificado, con la observación del revisor.', { maxW: 560, maxH: 400 }),
    ...fig('Pantalla de Inicio en un Teléfono', 'e08', CAP + '07-movil-inicio.png', 'Captura con un ancho de 390 px. El menú se desliza y las tarjetas ocupan todo el ancho.', { maxW: 220, maxH: 560 }),
    H2('Evidencias del Panel del Personal'),
    body('El panel exige iniciar sesión (@F(e09)). El administrador gestiona las líneas (@F(e10)), las paradas agrupadas por línea (@F(e11)), la ruta de cada línea tocando el mapa (@F(e12)), las tarifas (@F(e13)) y los micros con filtros (@F(e14)). El revisor, con su propio menú, atiende la bandeja de reportes pendientes (@F(e15)); en esa captura el dato de contacto del denunciante se ocultó para el informe.'),
    ...fig('Inicio de Sesión del Panel', 'e09', CAP + '08-login-panel.png', 'Captura de pantalla de http://localhost:3000/panel.html.', { maxW: 520, maxH: 420 }),
    ...fig('Gestión de Líneas', 'e10', CAP + '09-panel-lineas.jpg', 'Captura de pantalla con el rol de administrador.', { maxW: 560, maxH: 440 }),
    ...fig('Paradas Agrupadas por Línea y Sentido', 'e11', CAP + '10-panel-paradas.jpg', 'Captura de pantalla del panel.', { maxW: 560, maxH: 440 }),
    ...fig('Armado de la Ruta de una Línea sobre el Mapa', 'e12', CAP + '13-panel-ruta-mapa.jpg', 'Captura de pantalla. Tocar un lugar vacío del mapa crea una parada nueva y la agrega al final de la ruta.', { maxW: 560, maxH: 440 }),
    ...fig('Gestión de Tarifas', 'e13', CAP + '11-panel-tarifas.jpg', 'Captura de pantalla del panel.', { maxW: 560, maxH: 440 }),
    ...fig('Micros con Filtro por Línea', 'e14', CAP + '12-panel-micros-filtro.jpg', 'Captura de pantalla. Filtro: línea 35.', { maxW: 560, maxH: 440 }),
    ...fig('Bandeja de Reportes del Revisor', 'e15', CAP + '14-panel-revisor.jpg', 'Captura de pantalla con el rol de revisor.', { maxW: 560, maxH: 440 }),
    H2('Control de Versiones con Git'),
    body(`El trabajo se versionó con Git en la rama principal y se publicó en https://github.com/fernando-420/micrito-scz. El historial tiene ${git.length} commits con mensajes que siguen la convención «tipo(ámbito): descripción» (feat para una funcionalidad nueva, fix para una corrección, refactor para reorganizar el código). El historial completo se incluye en el Anexo C. Como el proyecto lo realiza un único integrante, todos los commits pertenecen a Fernando Adriel Montero Casanova (usuario de GitHub fernando-420).`),
  ];
}

/* ------------------------------------------------------------------ INVESTIGACIÓN IMRyD */
function ficha(cp, evidencia) {
  const filas = [
    ['Elemento', 'Descripción'],
    ['Identificador', cp.id],
    ['Funcionalidad', cp.titulo],
    ['Escenario', cp.entrada],
    ['Datos de entrada', cp.entrada],
    ['Resultado esperado', cp.esperado],
    ['Resultado obtenido', cp.obtenido],
    ['Estado', cp.estado === 'APROBADA' ? 'Aprobada' : 'Fallida'],
    ['Evidencia', evidencia],
  ];
  return filas;
}

function investigacion(P, fichas) {
  const { cps, resumen } = P;
  const estrategias = [
    ['Estrategia', 'Qué verifica', 'Aplicación en MICRITO-SCZ', 'Pertinencia'],
    ['Pruebas unitarias', 'Funciones y módulos aislados', 'Validaciones y reglas dentro de los servicios', 'Media: se cubren indirectamente a través de la API; quedan como mejora.'],
    ['Pruebas de integración', 'Colaboración entre capas y con la base de datos', 'Controlador → servicio → repositorio → MySQL en cada caso', 'Alta: los 25 casos recorren todas las capas.'],
    ['Pruebas de sistema', 'El sistema completo funcionando', 'Ejecución sobre el servidor real con base de datos de pruebas', 'Alta.'],
    ['Pruebas de aceptación', 'Cumplimiento de los criterios del usuario', 'Casos derivados de los criterios de aceptación CA004 a CA012 de las historias de usuario', 'Alta: vinculan la prueba con el requisito.'],
    ['Pruebas funcionales', 'Qué hace el sistema', 'Consultar, registrar, revisar y publicar', 'Alta: es el foco de la investigación.'],
    ['Pruebas no funcionales', 'Cómo lo hace (seguridad, usabilidad, rendimiento)', 'Control de roles y de sesión (RNF09, RNF10) y captura en teléfono (RNF15)', 'Parcial: no se midió rendimiento ni carga.'],
    ['Caja negra', 'Entradas y salidas sin mirar el código', 'Todos los casos se ejecutan contra la API y se comparan con lo esperado', 'Alta: es la técnica usada.'],
    ['Caja blanca', 'Caminos y decisiones internas del código', 'No se aplicó de forma sistemática', 'Baja para este alcance; se propone como mejora.'],
  ];
  const tecnicas = [
    ['Técnica de diseño', 'Idea', 'Ejemplo en el sistema'],
    ['Partición de equivalencia', 'Agrupar entradas que el sistema trata igual y probar un representante de cada grupo.', 'Fecha válida, fecha futura (CP-009) y fecha faltante (CP-008).'],
    ['Valores límite', 'Probar justo en el borde de los rangos.', 'Latitud 120, fuera de −90 a 90 (CP-017); capacidad de un micro mayor a 0 (CP-018).'],
    ['Tablas de decisión', 'Combinar condiciones con su resultado.', 'Activar una línea según tenga o no al menos 2 paradas (CP-015); permisos por rol (CP-006).'],
    ['Casos negativos', 'Verificar que lo inválido se rechaza con un mensaje claro.', 'Duplicados (CP-014, CP-018, CP-023), sin sesión (CP-006, CP-021).'],
  ];
  const herramientas = [
    ['Herramienta', 'Tipo', 'Uso habitual', 'Situación en el proyecto'],
    ['Script propio (tests/run-tests.js)', 'Caja negra sobre API', 'Ejecutar casos y comparar resultados', 'Usada: 25 casos con salida legible como evidencia.'],
    ['Jest · node:test', 'Pruebas unitarias en JavaScript', 'Probar funciones y módulos con aserciones', 'Propuesta como mejora para los servicios.'],
    ['Postman', 'Pruebas manuales y automáticas de API', 'Colecciones de peticiones HTTP', 'Alternativa; el script propio cumple la misma función.'],
    ['Selenium · Cypress', 'Pruebas de interfaz de punta a punta', 'Simular clics y formularios del navegador', 'Propuestas para automatizar las pantallas.'],
    ['JUnit', 'Pruebas unitarias en Java', 'Equivalente de Jest en el ecosistema Java', 'No aplica (el sistema usa JavaScript).'],
  ];
  const resumenRows = [
    ['ID', 'Funcionalidad evaluada', 'Resultado esperado', 'Resultado obtenido', 'Estado'],
    ...cps.map((c) => [c.id, c.titulo, c.esperado, c.obtenido, c.estado === 'APROBADA' ? 'Aprobada' : 'Fallida']),
  ];
  const defectos = [
    ['N.º', 'Defecto o inconsistencia', 'Cómo se detectó', 'Corrección'],
    ['1', 'Una restricción CHECK de capacidad del micro (ck_micro_cap) quedó dentro de un comentario del script schema.sql y no se creaba en la base.', 'Revisión del script al redactar el capítulo de base de datos. El caso CP-018 no lo detectó porque la validación de la capacidad también está en el servicio.', 'Se corrigió el script. La regla se cumple ahora en las dos capas.'],
    ['2', '«Desde mi ubicación» respondía que no había línea directa hacia un destino cercano, porque la parada de destino contaba como la parada más cercana y se aplicaba un radio de corte.', 'Uso real del sistema con la ubicación de un teléfono (captura del usuario).', 'Se excluyó el destino de las paradas candidatas, se retiró el corte y se agregaron los avisos «lejos» y «fuera de zona». Se cubrió con CP-022.'],
    ['3', 'Al armar una ruta sobre el mapa, las paradas ya agregadas no se dibujaban: el código comparaba el identificador de la fila de ruta con el de la parada.', 'Prueba piloto de la pantalla del panel.', 'Se corrigió el campo comparado (parada_id) y se repitió el flujo completo.'],
    ['4', 'Al crear una línea nueva el formulario se cerraba y no se ofrecía agregar su ruta, por lo que parecía que la ruta no se creaba.', 'Prueba piloto del flujo completo de creación de línea.', 'Al guardar una línea nueva se abre el editor de ruta y horario.'],
    ['5', 'El navegador mostraba una versión vieja de las pantallas después de actualizar el sistema.', 'Reporte del usuario («no me sale el mapa»).', 'El servidor envía Cache-Control: no-cache para que el navegador revalide los archivos.'],
  ];
  const nCp = cps.length, ok = cps.filter((c) => c.estado === 'APROBADA').length;
  return [
    H1('Investigación Aplicada: Estrategias de Testeo de Software (Formato IMRyD)'),
    H2('Introducción'),
    H3('Fundamentos del testeo de software'),
    body('Probar un software es ejecutarlo con la intención de encontrar diferencias entre lo que hace y lo que debería hacer. Myers et al. (2011) lo plantean como un ejercicio destructivo: una prueba exitosa es la que revela un error, no la que confirma que todo funciona. El testeo tiene dos objetivos complementarios: la verificación, que comprueba que el sistema se construyó conforme a su especificación («¿construimos el producto correctamente?»), y la validación, que comprueba que el sistema resuelve la necesidad real del usuario («¿construimos el producto correcto?») (Sommerville, 2016). Un tercer principio, formulado por el ISTQB (2023), es que probar muestra la presencia de defectos, pero nunca demuestra su ausencia, por lo que las pruebas deben diseñarse con criterio y no solo en cantidad.'),
    H3('Importancia del testeo en la calidad del software'),
    body('El costo de corregir un defecto crece cuanto más tarde se detecta: un error de especificación descubierto en producción cuesta mucho más que el mismo error descubierto al escribir el requisito (Pressman y Maxim, 2020). En un sistema de información como MICRITO-SCZ el riesgo es concreto: una tarifa mal mostrada induce a error a los pasajeros, un reporte que publica datos personales vulnera su confianza y una ruta guardada sin validar deja líneas inconsistentes. Las pruebas son la forma de comprobar, con evidencia y de manera repetible, que las reglas de negocio se cumplen.'),
    H3('Niveles y tipos de prueba'),
    bullet('**Pruebas unitarias.** Verifican la unidad más pequeña, como una función, de forma aislada y rápida. Son la base de la pirámide de pruebas (Fowler, 2012).'),
    bullet('**Pruebas de integración.** Comprueban que varios componentes colaboran bien, por ejemplo un servicio con su repositorio y la base de datos.'),
    bullet('**Pruebas de sistema.** Evalúan el sistema completo ya ensamblado, en un entorno parecido al real.'),
    bullet('**Pruebas de aceptación.** Verifican que el sistema cumple los criterios acordados con el usuario; en este proyecto, los criterios de aceptación de las historias de usuario.'),
    bullet('**Pruebas funcionales y no funcionales.** Las primeras comprueban qué hace el sistema; las segundas, cómo lo hace: seguridad, rendimiento, usabilidad, compatibilidad (ISO/IEC/IEEE, 2022).'),
    bullet('**Caja negra y caja blanca.** En la caja negra se prueban entradas y salidas sin conocer el código; en la caja blanca se diseñan los casos a partir de la estructura interna para recorrer sus caminos y decisiones (Myers et al., 2011).'),
    H3('Diseño de casos de prueba y herramientas'),
    body('Un caso de prueba es un conjunto de entradas, condiciones de ejecución y resultados esperados, con un objetivo concreto (IEEE, 2008). Para elegir los casos sin probar todas las combinaciones posibles se usan técnicas como la partición de equivalencia, los valores límite y las tablas de decisión (@T(tec)). Para ejecutarlos existen herramientas que van desde bibliotecas de pruebas unitarias hasta simuladores de navegador (@T(herr)).'),
    ...tab('Técnicas de Diseño de Casos de Prueba y su Uso en MICRITO-SCZ', 'tec', tecnicas, { widths: [2000, 3400, 3626] }),
    ...tab('Herramientas de Testeo de Software', 'herr', herramientas, { widths: [2200, 2000, 2300, 2526] }),
    H3('Problemática y objetivos de la investigación'),
    body('MICRITO-SCZ maneja información que los pasajeros usan para decidir y que el personal modifica: tarifas, rutas y reportes. La problemática es cómo asegurar, con los recursos de un proyecto académico, que las funcionalidades esenciales y las reglas de negocio funcionan y que lo hacen de forma verificable. El objetivo de esta investigación es seleccionar las estrategias de testeo más pertinentes para el sistema, aplicarlas mediante casos de prueba funcionales ejecutados sobre el sistema real y analizar los resultados con una mirada crítica.'),
    H2('Métodos'),
    H3('Metodología de la investigación'),
    body('La investigación fue aplicada y de enfoque mixto. Primero se hizo una revisión bibliográfica sobre fundamentos, niveles y técnicas de testeo. Después se seleccionaron las estrategias pertinentes para el proyecto y se diseñaron casos de prueba a partir de los criterios de aceptación de las historias de usuario y de las reglas de negocio. Finalmente se ejecutaron los casos sobre el sistema, se registraron los resultados reales y se analizaron.'),
    H3('Fuentes consultadas'),
    body('Se consultaron libros de referencia de ingeniería de software y de pruebas (Myers et al., 2011; Pressman y Maxim, 2020; Sommerville, 2016), el programa de estudio del ISTQB (2023), las normas ISO/IEC/IEEE 29119-1 (2022) e IEEE 829 (2008) sobre conceptos y documentación de pruebas, y la descripción de la pirámide de pruebas de Fowler (2012).'),
    H3('Estrategias seleccionadas y justificación'),
    body('La @T(estrat) muestra las estrategias evaluadas y la pertinencia de cada una. Se seleccionaron las pruebas de integración y de sistema con enfoque de caja negra, orientadas a la aceptación. Esa decisión se justifica porque: (a) el valor del sistema está en la cadena completa pantalla, API, regla de negocio y base de datos, y no en funciones aisladas; (b) los criterios de aceptación ya describen entradas y salidas observables; y (c) una prueba de caja negra no depende de la implementación interna y sigue siendo válida si el código se reorganiza.'),
    ...tab('Estrategias de Testeo y su Pertinencia para MICRITO-SCZ', 'estrat', estrategias, { widths: [1600, 2000, 3000, 2426] }),
    H3('Funcionalidades evaluadas'),
    body('Se evaluaron las funcionalidades esenciales del MVP: consulta de líneas (CU02), consulta de tarifas (CU03), inicio de sesión y permisos (CU14), carga de tarifas con historial (CU09), registro, revisión, publicación y seguimiento de reportes (CU05, CU07, CU13), gestión de líneas, rutas, paradas y micros (CU08, CU10) y planificación de viajes (CU01), además de reglas de negocio como la unicidad, los rangos y las restricciones de eliminación.'),
    H3('Procedimiento de diseño y ejecución'),
    numbered('Para cada caso de uso y criterio de aceptación se redactó al menos un caso positivo y uno negativo con su entrada y su resultado esperado.', 'proc'),
    numbered('Los casos se codificaron en tests/run-tests.js. El script crea la base de datos «micrito_scz_test» con los scripts del repositorio, inicia el servidor en un puerto aparte, envía las peticiones HTTP y compara la respuesta con lo esperado.', 'proc'),
    numbered('Cada caso imprime su identificador, la entrada, el resultado esperado, el resultado obtenido y el estado. Esa salida es la evidencia de ejecución y está completa en el Anexo B.', 'proc'),
    numbered('Los casos con interfaz se complementaron con capturas del sistema funcionando, tomadas sobre las mismas funcionalidades.', 'proc'),
    numbered('La ejecución se repitió después de cada cambio importante para detectar regresiones.', 'proc'),
    H2('Resultados'),
    body(`Se ejecutaron ${nCp} casos de prueba funcionales sobre el sistema. ${resumen.replace('Resumen: ', 'Resultado: ')} (@T(res)). Cada caso registra su identificador, la funcionalidad evaluada, la entrada, el resultado esperado, el resultado obtenido y su estado.`),
    ...tab('Resultados de los Casos de Prueba Ejecutados', 'res', resumenRows, { widths: [950, 2450, 2300, 2476, 850], size: 16, center: [0, 4] },
      'Elaboración propia. Resultados reales de la ejecución de npm test; el detalle de entradas está en el Anexo B.'),
    H3('Fichas de los casos de prueba con evidencia'),
    body('A continuación se presentan, con el formato solicitado, ocho casos representativos con su evidencia de ejecución. Cubren consultas, validaciones, reglas de negocio, permisos, publicación y planificación.'),
    ...fichas,
    H2('Discusión'),
    H3('Cumplimiento de los resultados esperados'),
    body(`En la ejecución final los ${nCp} casos fueron aprobados: el resultado obtenido coincidió con el esperado en todos. Esto confirma que las funcionalidades esenciales del MVP responden a sus criterios de aceptación y que las reglas de negocio RN-01 a RN-15 se cumplen cuando se ejercitan por la API, incluidos los casos negativos: datos incompletos, duplicados, fechas futuras, permisos insuficientes y eliminaciones prohibidas.`),
    H3('Errores e inconsistencias identificados'),
    body('Que todos los casos aprueben no significa que el sistema no tuviera defectos: significa que los defectos conocidos están corregidos y cubiertos. Durante el desarrollo se detectaron los defectos de la @T(def), algunos por las pruebas, otros por la revisión de código y otros por el uso real. El primero es especialmente instructivo: la restricción de la base de datos no se creaba, y ningún caso lo detectó porque la misma regla se valida también en el servicio.'),
    ...tab('Defectos Detectados y Corregidos durante el Desarrollo', 'def', defectos, { widths: [500, 3400, 2800, 2326] }),
    H3('Limitaciones del sistema y de las pruebas'),
    bullet('Las pruebas automatizadas cubren la API, no las pantallas: los clics, el mapa y el diseño adaptable se verificaron manualmente con capturas.'),
    bullet('No se midió el rendimiento ni el comportamiento con muchos usuarios simultáneos, ni se hizo una prueba de seguridad más allá del control de roles y las contraseñas con hash.'),
    bullet('No se calculó la cobertura de código, por lo que no se sabe qué porcentaje de las ramas internas se ejecutó.'),
    bullet('Los datos son de ejemplo. El trazado del mapa depende de un servicio externo (OSRM) y no es el recorrido oficial de los micros. El planificador solo considera un transbordo y no usa horarios.'),
    bullet('Una parada puede repetir el nombre de otra; el sistema lo permite y la distingue por su identificador y su ubicación.'),
    H3('Oportunidades de mejora'),
    bullet('Agregar pruebas unitarias a los servicios con Jest o el ejecutor de pruebas de Node.js, y medir la cobertura.'),
    bullet('Automatizar las pantallas más críticas (consulta, reporte y revisión) con Cypress o Selenium.'),
    bullet('Ejecutar las pruebas en cada subida de código con integración continua.'),
    bullet('Incorporar pruebas no funcionales: carga sobre la consulta de líneas, revisión de seguridad y accesibilidad según WCAG.'),
    H3('Pertinencia de las estrategias y calidad del software'),
    body('La estrategia elegida resultó pertinente: las pruebas de caja negra sobre la API verificaron en conjunto la lógica, la persistencia y los permisos con poco código de prueba y sin depender de la interfaz. Sus límites, descritos arriba, indican el siguiente paso natural: sumar pruebas unitarias para localizar fallos con precisión y pruebas de interfaz para proteger las pantallas. En un sistema que publica tarifas y reportes, el aseguramiento de la calidad no es un trámite final sino una práctica continua: cada regla de negocio debería tener un caso de prueba que la proteja, y cada defecto corregido debería dejar un caso que impida su regreso.'),
  ];
}

/* ------------------------------------------------------------------ CIERRE */
function cierre() {
  return [
    H1('Conclusiones y Recomendaciones'),
    H2('Conclusiones'),
    body('MICRITO-SCZ cumple su objetivo: reúne en un sistema web las tarifas, líneas, rutas, paradas, horarios e incidentes del transporte público de Santa Cruz de la Sierra, y ofrece un panel con control de acceso para mantener esa información. Se implementaron todas las funciones Must Have del MVP y se adelantó el planificador de viajes, que no estaba previsto en la primera versión.'),
    body('La arquitectura en tres capas, con las reglas de negocio en los servicios y todo el SQL en los repositorios, permitió cambiar la base de datos de SQLite a MySQL sin modificar las pantallas y facilitó la prueba de cada regla. Las restricciones de la base de datos respaldan esas reglas, de modo que un dato inválido no entra aunque falle una validación.'),
    body('La investigación sobre testeo mostró que una estrategia de caja negra sobre la API verifica de forma económica el recorrido completo de cada funcionalidad: los 25 casos ejecutados fueron aprobados y dejaron evidencia repetible. También mostró sus límites, porque un defecto de la base de datos pasó inadvertido, lo que justifica complementar con pruebas unitarias y de interfaz.'),
    body('El diseño de interfaces, guiado por mockups y wireframes, dio como resultado pantallas coherentes entre sí y usables en computadora y en teléfono. El uso real del sistema aportó correcciones que ningún caso de prueba había previsto, como la mejora de «Desde mi ubicación» y el flujo de armado de rutas sobre el mapa.'),
    H2('Recomendaciones'),
    bullet('Validar los datos de líneas, operadores, horarios y tarifas con los operadores y con la autoridad municipal antes de un uso real, registrando su fuente y su vigencia.'),
    bullet('Desplegar el sistema detrás de HTTPS, cambiar las contraseñas de demostración, configurar copias de seguridad diarias de la base de datos y mover la sesión a un almacén compartido si se usa más de un servidor.'),
    bullet('Reemplazar el servicio público de demostración de OSRM por una instalación propia o por los trazados oficiales de cada línea.'),
    bullet('Ampliar el planificador a más de un transbordo y a los horarios, y evaluar el seguimiento por GPS y la ocupación cuando existan equipos y acuerdos con las líneas.'),
    bullet('Incorporar pruebas unitarias, pruebas de interfaz e integración continua, y medir la cobertura del código.'),
    bullet('Probar el sistema con pasajeros reales para confirmar las metas de usabilidad (RNF14 y RNF15) y ajustar las pantallas.'),
  ];
}

function anexos(P, git, trazaRows, cambiosRows) {
  return [
    H1('Anexos'),
    H2('Anexo A. Matriz de Trazabilidad'),
    body('La @T(traza) relaciona cada requisito con su prioridad, su caso de uso, su historia de usuario, su narrativa y el diagrama que lo representa.'),
  ];
}
module.exports = { leerPruebas, implementacion, investigacion, cierre, ficha };

