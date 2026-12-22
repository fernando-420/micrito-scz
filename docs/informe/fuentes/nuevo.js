// Capítulos nuevos del informe final (los capítulos de análisis y diseño se reutilizan de la Actividad 3).
const L = require('./lib');
const { body, bullet, numbered, H1, H2, H3, capTabla, capFigura, nota, tabla, figura, codigo } = L;
const IMG = 'C:/Users/Usuario/AppData/Local/Temp/claude/s/089765674570/scratchpad/informe/img/';
const CAP = 'C:/Users/Usuario/Documents/micrito-scz/docs/capturas/';

const fig = (title, key, path, notaTxt, opts) => [...capFigura(title, key), figura(path, opts), nota(notaTxt)];
const tab = (title, key, rows, o = {}, notaTxt = 'Elaboración propia.') => [...capTabla(title, key), tabla(rows, o), nota(notaTxt)];

/* ------------------------------------------------------------------ INTRODUCCIÓN */
function introduccion() {
  return [
    H1('Introducción', { pageBreak: true }),
    body('Moverse por Santa Cruz de la Sierra en micro exige resolver preguntas que hoy no tienen una respuesta única y confiable: cuánto cuesta el pasaje que corresponde a cada pasajero, en qué parada se aborda cada línea, a qué hora circula y a quién reclamar ante un cobro indebido. MICRITO-SCZ es el sistema de información que reúne esas respuestas en un solo lugar. Este informe técnico documenta el entregable final de Sistemas de Información I: el sistema funcionando, su diseño, su base de datos, su implementación y la investigación aplicada sobre estrategias de testeo de software.'),
    body('El documento integra el análisis realizado en las actividades 1, 2 y 3 (requisitos, alcance, modelado UML) con lo que se construyó después: las reglas de negocio, el diseño de interfaces, la arquitectura de software por capas, el diseño conceptual, lógico y físico de la base de datos MySQL, la implementación del sistema y su ejecución con evidencias reales. El capítulo de investigación sigue el formato IMRyD (Introducción, Métodos, Resultados y Discusión) y presenta 25 casos de prueba ejecutados sobre el sistema, todos con su resultado esperado, su resultado obtenido y su evidencia.'),
    body('El código fuente, los scripts de base de datos, las instrucciones de instalación y el historial de commits están en el repositorio https://github.com/fernando-420/micrito-scz. La estructura de este informe respeta la solicitada en la consigna del entregable; los capítulos heredados de la Actividad 3 conservan su contenido y se actualizaron donde el sistema construido cambió lo diseñado, lo que se indica expresamente en cada caso.'),
  ];
}

/* ------------------------------------------------------------------ OBJETIVOS */
function objetivos() {
  return [
    H1('Objetivos'),
    H2('Objetivo General'),
    body('Desarrollar y documentar MICRITO-SCZ, un sistema de información web para consultar tarifas, recorridos, paradas, horarios e incidentes del transporte público de Santa Cruz de la Sierra y para mantener esa información desde un panel con control de acceso, validando su funcionamiento mediante casos de prueba con evidencia real.'),
    H2('Objetivos Específicos'),
    bullet('Implementar las funcionalidades esenciales del producto mínimo viable: consulta de líneas y tarifas, planificación de viajes, reportes de cobros e incidentes con revisión, y gestión de líneas, rutas, paradas, tarifas y micros.'),
    bullet('Formalizar las reglas de negocio del dominio (RN-01 a RN-15) y hacerlas cumplir tanto en la capa de servicios como en la base de datos.'),
    bullet('Diseñar una base de datos relacional en MySQL con sus modelos conceptual, lógico y físico, con restricciones que respalden la integridad de los datos.'),
    bullet('Construir el sistema con una arquitectura de tres capas separando presentación, lógica de negocio y acceso a datos.'),
    bullet('Diseñar y construir interfaces coherentes con los wireframes y mockups, utilizables en computadora y en teléfono.'),
    bullet('Investigar las estrategias de testeo de software, seleccionar las más pertinentes y ejecutar al menos tres casos de prueba funcionales con evidencia, siguiendo el formato IMRyD.'),
    bullet('Controlar las versiones del trabajo con Git y publicarlo en GitHub.'),
  ];
}

/* ------------------------------------------------------------------ ESTADO DEL MVP */
function estadoMvp() {
  const rows = [
    ['Función del MVP', 'Casos de uso', 'Estado en la versión final', 'Observación'],
    ['Consulta de tarifas', 'CU03, CU09', 'Implementada', 'Tarifa por categoría con norma de respaldo, fuente y vigencia; el administrador carga o actualiza y se guarda el historial (RN-12). Se puede crear una categoría nueva con su tarifa.'],
    ['Consulta y mantenimiento de líneas', 'CU02, CU08', 'Implementada', 'Recorrido ida y vuelta con paradas ordenadas, horario semanal y mapa. El panel permite crear la línea, armar su ruta tocando el mapa y editar el horario.'],
    ['Gestión básica de micros', 'CU10', 'Implementada', 'Placa, interno, capacidad, estado y línea; filtros por línea, estado y búsqueda por placa o interno.'],
    ['Reportes de cobros e incidentes', 'CU04–CU07, CU11, CU13', 'Implementada', 'Código de seguimiento, bandeja del revisor con verificación o rechazo y observación obligatoria; solo los incidentes verificados se publican, sin datos del denunciante. El reporte incluye el número de interno del micro.'],
    ['Acceso y protección de datos', 'CU14', 'Implementada (parcial)', 'Inicio de sesión con roles ADMIN y REVISOR, contraseñas con scrypt, sesión con cookie HttpOnly y control de permisos por ruta. HTTPS y copia de seguridad diaria (RNF12 y RNF18) quedan para el despliegue.'],
    ['Búsqueda de opciones de ruta', 'CU01', 'Implementada (adelantada)', 'El diseño la ubicaba después del MVP (Should Have). Se implementó entre dos paradas, con un transbordo, y «Desde mi ubicación», que recomienda la línea y la parada más cercana.'],
    ['GPS, ocupación en tiempo real, zonas de riesgo', 'CU12 y RF11–RF18', 'No implementada', 'Se mantiene fuera del alcance, tal como se decidió en la Actividad 2. El rol de transportista existe solo como valor permitido en la base de datos.'],
  ];
  return [H2('Estado de Implementación del MVP'),
    body('Al terminar el desarrollo se comparó lo diseñado con lo construido (@T(mvp)). Todas las funciones Must Have del MVP quedaron implementadas, se adelantó el planificador de viajes (CU01) y se mantuvieron fuera las funciones que dependen de datos o equipos que no existen.'),
    ...tab('Estado de las Funciones del MVP en la Versión Final', 'mvp', rows, { widths: [2000, 1300, 1500, 4226] })];
}

/* ------------------------------------------------------------------ REGLAS DE NEGOCIO */
function reglasNegocio() {
  const rows = [
    ['Código', 'Regla de negocio', 'Dónde se hace cumplir', 'Caso de prueba'],
    ['RN-01', 'El número de línea es único.', 'lineaService; UNIQUE en linea.numero', 'CP-014'],
    ['RN-02', 'Una línea solo puede estar ACTIVA si su ruta tiene al menos 2 paradas.', 'lineaService al activar o actualizar la línea', 'CP-015'],
    ['RN-03', 'El orden de las paradas no se repite dentro de una ruta.', 'rutaService (asigna el siguiente orden); UNIQUE (ruta_id, orden)', 'CP-001'],
    ['RN-04', 'Las tarifas y los montos son números mayores o iguales a 0.', 'tarifaService; CHECK ck_tarifa_monto y ck_rep_monto', 'CP-021'],
    ['RN-05', 'No se elimina una parada que pertenece a la ruta de una línea ACTIVA.', 'paradaService; FK con ON DELETE RESTRICT', 'CP-016'],
    ['RN-06', 'La latitud está entre −90 y 90, y la longitud entre −180 y 180.', 'paradaService; CHECK ck_parada_lat y ck_parada_lng', 'CP-017'],
    ['RN-07', 'Solo el rol autorizado modifica datos (matriz de actores y permisos).', 'Middleware requiereRol en cada ruta protegida', 'CP-006, CP-025'],
    ['RN-08', 'Un reporte pasa de PENDIENTE a VERIFICADO o RECHAZADO, con observación obligatoria.', 'reporteService; CHECK ck_rep_revision', 'CP-010'],
    ['RN-09', 'En la planificación, el destino debe estar después del origen en el mismo sentido.', 'planificadorService', 'CP-019'],
    ['RN-10', 'Las líneas inactivas no se muestran al público.', 'lineaRepository (consultas públicas filtran por ACTIVA)', 'CP-020'],
    ['RN-11', 'Solo se publican los incidentes verificados, sin datos del denunciante (RNF13).', 'reporteService y reporteRepository (columnas públicas sin contacto)', 'CP-011, CP-012'],
    ['RN-12', 'Cada cambio de tarifa guarda usuario, fecha, valor anterior y nuevo (RNF11).', 'tarifaService; tabla historial_tarifa', 'CP-005'],
    ['RN-13', 'La fecha del suceso de un reporte no puede ser futura.', 'reporteService', 'CP-009'],
    ['RN-14', 'La placa de un micro es única y su capacidad es mayor a 0.', 'microService; UNIQUE en micro.placa; CHECK ck_micro_cap', 'CP-018'],
    ['RN-15', 'El interno (hasta 10 letras, números o guiones) es único dentro de su línea; en un reporte es opcional y, si coincide con un micro registrado de esa línea, el revisor ve su placa.', 'microService y reporteService; UNIQUE (linea_id, interno)', 'CP-023'],
  ];
  return [
    H1('Reglas de Negocio'),
    body('Las reglas de negocio son las condiciones del dominio que el sistema debe respetar siempre, sin importar la pantalla desde la que se use. Surgieron de la normativa tarifaria (Concejo Municipal de Santa Cruz de la Sierra, 2026b), de los requisitos de la Actividad 3 y de decisiones de diseño tomadas durante el desarrollo. Se identifican con el código RN-nn y se hacen cumplir en dos niveles: la capa de servicios las valida y devuelve un mensaje claro al usuario, y la base de datos las respalda con restricciones, de modo que un dato inválido no entre ni siquiera por un camino imprevisto (@T(rn)).'),
    ...tab('Reglas de Negocio de MICRITO-SCZ y Dónde se Hacen Cumplir', 'rn', rows, { widths: [950, 3500, 3176, 1400] },
      'Elaboración propia. Cada regla tiene al menos un caso de prueba en el capítulo de investigación.'),
    body('La regla RN-15 muestra cómo evolucionó el diseño. Al probar el reporte de cobros se vio que el pasajero identifica al micro por el número de interno pintado en la unidad y no por su placa; por eso el reporte incluye un interno opcional y el revisor, al ver la bandeja, recibe la placa si ese interno está registrado en la línea.'),
  ];
}

/* ------------------------------------------------------------------ INTERFACES */
async function interfaces() {
  const wfNota = 'Elaboración propia. Los círculos rojos numeran las zonas que se describen en el texto.';
  return [
    H1('Diseño de Interfaces: Wireframes y Mockups'),
    body('El diseño de las interfaces se hizo en dos niveles. Los wireframes son bocetos de baja fidelidad en escala de grises que fijan qué elementos tiene cada pantalla y dónde van, sin colores ni imágenes. Los mockups son diseños de alta fidelidad con la identidad visual del sistema: verde institucional, naranja de acento, el logotipo y la ilustración de Santa Cruz. Primero se definieron los wireframes, luego se elaboraron los mockups y finalmente se construyeron las pantallas, de modo que las interfaces implementadas siguen ese orden de diseño.'),
    H2('Principios de Diseño'),
    bullet('**Consulta sin fricción.** El pasajero no necesita cuenta: busca una línea o planifica un viaje en dos pasos desde la pantalla de inicio (RNF14).'),
    bullet('**Una sola identidad visual.** Barra de navegación, banner verde, tarjetas blancas y botones naranja de acción principal en todo el sitio.'),
    bullet('**Adaptable.** Las mismas pantallas se usan en computadora y en teléfono; en pantallas angostas el menú se desliza y las tablas se convierten en tarjetas (RNF15).'),
    bullet('**Datos con origen.** Cada línea y cada tarifa muestra su fuente y su fecha de actualización.'),
    H2('Wireframes'),
    body('Se elaboraron cinco wireframes que cubren las pantallas principales: inicio y búsqueda de líneas (@F(wfInicio)), detalle de una línea (@F(wfLinea)), planificación de viaje (@F(wfPlan)), reporte de cobro o incidente (@F(wfRep)) y el panel de administración (@F(wfPanel)).'),
    ...fig('Wireframe de la Pantalla de Inicio', 'wfInicio', IMG + 'wf-inicio.png', wfNota + ' (1) Banner con buscador de líneas. (2) Búsquedas rápidas. (3) Tarjetas de línea con operador, estado, tarifa y horario.', { maxW: 560 }),
    ...fig('Wireframe del Detalle de una Línea', 'wfLinea', IMG + 'wf-linea.png', wfNota + ' (1) Pestañas Ida y Vuelta. (2) Lista de paradas numeradas. (3) Horario semanal.', { maxW: 560 }),
    ...fig('Wireframe de Planificar Viaje', 'wfPlan', IMG + 'wf-planificar.png', wfNota + ' (1) Pestañas «Desde mi ubicación» y «Entre dos paradas». (2) Origen y destino. (3) Opción de línea directa. (4) Opción con transbordo.', { maxW: 560 }),
    ...fig('Wireframe del Formulario de Reporte', 'wfRep', IMG + 'wf-reportar.png', wfNota + ' (1) Tipo de reporte. (2) Línea, interno, fecha, hora y monto. (3) Descripción. (4) Envío del reporte.', { maxW: 560 }),
    ...fig('Wireframe del Panel de Administración', 'wfPanel', IMG + 'wf-panel.png', wfNota + ' (1) Encabezado de sección con acción principal. (2) Menú lateral. (3) Botón «Nueva línea». (4) Tabla con acciones por fila.', { maxW: 560 }),
    H2('Mockups'),
    body('Los mockups de alta fidelidad definieron la apariencia final del sistema. Se diseñaron tres: la pantalla de inicio del sitio público (@F(mkInicio)), el inicio de sesión (@F(mkLogin)) y el panel de administración (@F(mkPanel)). A partir de ellos se establecieron la paleta, la tipografía, el fondo con la bandera flameando, el mapa de Santa Cruz en los paneles y los iconos del menú.'),
    ...fig('Mockup de la Pantalla de Inicio', 'mkInicio', IMG + 'mockup-inicio.jpg', 'Elaboración propia. Diseño de referencia del sitio público.', { maxW: 360, maxH: 600 }),
    ...fig('Mockup del Inicio de Sesión', 'mkLogin', IMG + 'mockup-login.jpg', 'Elaboración propia. Diseño de referencia para la pantalla de acceso del personal.', { maxW: 360, maxH: 600 }),
    ...fig('Mockup del Panel de Administración', 'mkPanel', IMG + 'mockup-panel.jpg', 'Elaboración propia. Diseño de referencia del panel con menú lateral, banner de bienvenida y tablas.', { maxW: 520, maxH: 600 }),
    H2('Coherencia entre el Diseño y la Implementación'),
    body('La @T(coh) compara cada diseño con la pantalla construida. Las capturas de las pantallas implementadas están en el capítulo de implementación.'),
    ...tab('Coherencia entre Wireframes, Mockups e Interfaces Implementadas', 'coh', [
      ['Pantalla', 'Diseño de referencia', 'Pantalla implementada', 'Ajustes durante la construcción'],
      ['Inicio y búsqueda de líneas', 'Wireframe 1 y mockup de inicio', 'Inicio del sitio público', 'Se agregaron las búsquedas rápidas y el resumen de líneas activas.'],
      ['Detalle de línea', 'Wireframe 2', 'Detalle de línea con mapa y horario', 'El trazado sigue las calles mediante el servicio OSRM en lugar de una línea recta.'],
      ['Planificar viaje', 'Wireframe 3', 'Planificador con dos pestañas', 'Se añadió «Desde mi ubicación» y la sugerencia de transbordo.'],
      ['Reportar', 'Wireframe 4', 'Formulario de reporte', 'Se agregó el campo de número de interno (RN-15).'],
      ['Panel de administración', 'Wireframe 5 y mockup de panel', 'Panel con menú lateral y tablas', 'Se añadieron filtros de micros, mapa para armar la ruta y paradas agrupadas por línea.'],
      ['Inicio de sesión', 'Mockup de inicio de sesión', 'Pantalla de acceso del panel', 'Botón «Continuar con Google» opcional y acceso como pasajero.'],
    ], { widths: [1700, 2000, 2326, 3000] }),
  ];
}

/* ------------------------------------------------------------------ ARQUITECTURA */
function arquitectura() {
  const api = [
    ['Método', 'Ruta (/api)', 'Propósito', 'Caso de uso', 'Acceso'],
    ['POST', '/auth/login', 'Iniciar sesión con correo y contraseña', 'CU14', 'Público'],
    ['POST', '/auth/logout · GET /auth/me', 'Cerrar sesión · consultar la sesión actual', 'CU14', 'Sesión'],
    ['GET · POST', '/auth/config · /auth/google', 'Configuración y acceso con Google (opcional)', 'CU14', 'Público'],
    ['GET', '/lineas · /lineas/:id', 'Buscar líneas activas · detalle con ruta y horario', 'CU02', 'Público'],
    ['GET', '/lineas/:id/incidentes', 'Incidentes verificados de la línea', 'CU06', 'Público'],
    ['GET', '/paradas · /paradas/:id', 'Paradas y líneas que pasan por cada una', 'CU02', 'Público'],
    ['GET', '/planificar · /cerca-de-mi', 'Opciones entre dos paradas · opciones desde la ubicación', 'CU01', 'Público'],
    ['GET', '/categorias · /tarifas', 'Categorías de pasajero · tarifa vigente', 'CU03', 'Público'],
    ['POST · GET', '/reportes · /reportes/:codigo', 'Registrar un reporte · consultar su estado', 'CU04, CU05, CU07', 'Público'],
    ['POST · PUT · DELETE', '/lineas, /lineas/:id', 'Crear, editar y eliminar líneas', 'CU08', 'ADMIN'],
    ['PUT · POST · DELETE', '/lineas/:id/horarios · /lineas/:id/paradas · /ruta-paradas/:id', 'Horario semanal y paradas de la ruta', 'CU08', 'ADMIN'],
    ['POST · PUT · DELETE', '/paradas, /paradas/:id', 'Gestionar paradas', 'CU08', 'ADMIN'],
    ['POST · GET', '/categorias · /tarifas · /tarifas/:categoria/historial', 'Cargar tarifas y consultar su historial', 'CU09', 'ADMIN'],
    ['GET · POST', '/micros', 'Listar y registrar micros', 'CU10', 'ADMIN'],
    ['GET', '/incidentes/revisados', 'Listado de incidentes revisados', 'CU11', 'ADMIN, REVISOR'],
    ['GET · PATCH', '/reportes · /reportes/:id/estado', 'Bandeja de pendientes · verificar o rechazar', 'CU13', 'REVISOR'],
  ];
  const stack = [
    ['Capa', 'Tecnología', 'Función', 'Justificación'],
    ['Presentación', 'HTML5, CSS3 y JavaScript sin frameworks; Leaflet 1.9.4 con OpenStreetMap', 'Interfaces web adaptables y mapas', 'Cero dependencias de compilación: el sistema se abre desde cualquier navegador y es fácil de explicar y defender.'],
    ['Lógica', 'Node.js y Express 4', 'API REST, reglas de negocio y autenticación', 'JavaScript en cliente y servidor; Express permite una API pequeña, clara y probada con facilidad.'],
    ['Acceso a datos', 'mysql2 (promesas)', 'Consultas parametrizadas y transacciones', 'Evita la inyección SQL y mantiene todo el SQL en un solo lugar (repositories).'],
    ['Datos', 'MySQL 8.4 (InnoDB)', 'Base de datos relacional', 'Integridad referencial, restricciones CHECK y UNIQUE que respaldan las reglas de negocio.'],
    ['Seguridad', 'scrypt, cookie HttpOnly, roles', 'Contraseñas y sesión', 'scrypt viene incluido en Node.js; la cookie HttpOnly no es legible desde JavaScript.'],
    ['Pruebas', 'Script propio de caja negra', 'Casos de prueba contra la API', 'Ejecuta los casos sobre una base de datos aparte, sin tocar los datos reales.'],
  ];
  return [
    H1('Arquitectura de Software'),
    body('MICRITO-SCZ sigue una arquitectura de tres capas, como se propuso en la Actividad 3, y la implementa con una separación estricta de responsabilidades dentro del servidor (@F(arq)). El navegador solo conoce la API; la API solo habla con los servicios; los servicios solo usan repositorios; y solo los repositorios escriben SQL. Esa regla impide, por ejemplo, que una pantalla acceda directamente a la base de datos o que una consulta SQL contenga lógica de negocio.'),
    ...fig('Arquitectura de Tres Capas de MICRITO-SCZ', 'arq', IMG + 'arquitectura.png', 'Elaboración propia. Las líneas punteadas indican dependencias externas y de verificación.', { maxW: 600 }),
    H2('Responsabilidad de Cada Componente'),
    bullet('**routes/index.js** define los endpoints y protege los que lo requieren con los middlewares de sesión y de rol.'),
    bullet('**controllers/** reciben la petición HTTP, extraen los parámetros y devuelven JSON. No contienen reglas de negocio; los errores se transforman en respuestas HTTP con el middleware de errores.'),
    bullet('**services/** concentran las reglas de negocio RN-01 a RN-15 y las validaciones. El servicio del planificador implementa la búsqueda de líneas directas, de transbordos y de la parada más cercana (distancia de Haversine).'),
    bullet('**repositories/** son la única capa con SQL: consultas parametrizadas con mysql2 y una función de transacción para las operaciones que modifican varias tablas.'),
    bullet('**middlewares/** manejan la sesión (mapa en memoria con cookie HttpOnly «sid»), la verificación del rol y el formato uniforme de los errores.'),
    H2('Tecnologías y Justificación'),
    body('La @T(stack) resume las tecnologías empleadas y por qué se eligieron. La decisión central fue priorizar la simplicidad: un solo lenguaje, pocas dependencias (Express y mysql2) y un navegador como único cliente.'),
    ...tab('Tecnologías del Sistema y Justificación de su Elección', 'stack', stack, { widths: [1300, 2400, 2000, 3326] }),
    H2('Interfaz de Programación (API REST)'),
    body('La API expone 33 operaciones agrupadas por caso de uso (@T(api)). Las respuestas son JSON y usan los códigos HTTP estándar (Fielding et al., 2022): 200 y 201 para éxito, 400 para datos inválidos, 401 y 403 para autenticación y permisos, 404 y 409 para recursos inexistentes o en conflicto.'),
    ...tab('Operaciones de la API REST Implementadas', 'api', api, { widths: [1000, 2600, 2900, 1126, 1400] },
      'Elaboración propia. Esta tabla reemplaza a la propuesta preliminar de la Actividad 3, que se ajustó al sistema construido.'),
    H2('Decisiones de Diseño y Limitaciones'),
    bullet('**Sesión en memoria.** Es suficiente para un piloto con un servidor; para varias instancias habría que moverla a la base de datos o a un almacén compartido.'),
    bullet('**Contraseñas con scrypt.** Se evitó guardar contraseñas en texto plano; el valor guardado incluye una sal aleatoria.'),
    bullet('**Trazado por calles con OSRM.** El mapa dibuja el recorrido más corto en auto entre las paradas usando el servidor público de demostración de OSRM. Es una aproximación: no es el recorrido oficial del micro, y las coordenadas de las paradas salen del servidor hacia ese servicio externo.'),
    bullet('**Sin HTTPS en el entorno local.** El requisito RNF12 se cumpliría al desplegar detrás de un proxy con certificado. Además, el navegador solo permite la ubicación del dispositivo en contextos seguros (HTTPS o localhost).'),
  ];
}

/* ------------------------------------------------------------------ BASE DE DATOS */
function baseDatos() {
  const entidades = [
    ['Entidad', 'Descripción', 'Atributos principales'],
    ['Usuario', 'Persona del personal que inicia sesión en el panel.', 'nombre, correo, contraseña (hash), rol, activo'],
    ['CategoriaPasajero', 'Tipo de pasajero con tarifa propia.', 'nombre, descripción'],
    ['Tarifa', 'Monto vigente de una categoría con su respaldo legal.', 'monto, vigente desde, norma de respaldo, fuente'],
    ['HistorialTarifa', 'Registro de cada cambio de tarifa.', 'monto anterior, monto nuevo, usuario, fecha'],
    ['Linea', 'Servicio de micro con su operador.', 'número, nombre, operador, fuente, estado'],
    ['Ruta', 'Recorrido de una línea en un sentido.', 'sentido (ida o vuelta), trazado'],
    ['Parada', 'Punto geográfico donde el micro se detiene.', 'nombre, zona, latitud, longitud, tipo'],
    ['RutaParada', 'Presencia ordenada de una parada en una ruta.', 'orden'],
    ['Horario', 'Servicio de una línea por día de la semana.', 'día, hora de inicio, hora de fin, frecuencia'],
    ['Micro', 'Unidad física asignada a una línea.', 'placa, interno, capacidad, estado'],
    ['Reporte', 'Reclamo de cobro o incidente del pasajero.', 'código, tipo, fecha, descripción, contacto, estado, observación, interno, monto, tipo de incidente, lugar'],
  ];
  const rel = [
    ['Relación', 'Cardinalidad', 'Significado'],
    ['Categoría — Tarifa', '1 a 1', 'Cada categoría tiene una sola tarifa vigente.'],
    ['Tarifa — HistorialTarifa', '1 a N', 'Una tarifa acumula muchos cambios.'],
    ['Usuario — HistorialTarifa', '1 a N', 'Un administrador realiza muchos cambios de tarifa.'],
    ['Línea — Ruta', '1 a N', 'Una línea tiene hasta dos rutas, ida y vuelta.'],
    ['Ruta — Parada', 'N a M (con RutaParada)', 'Una ruta pasa por muchas paradas y una parada puede estar en muchas rutas.'],
    ['Línea — Horario', '1 a N', 'Una línea tiene un horario por día de la semana.'],
    ['Línea — Micro', '1 a N', 'Una línea agrupa varios micros; un micro puede quedar sin línea.'],
    ['Línea — Reporte', '1 a N', 'Cada reporte se refiere a una línea.'],
    ['Usuario — Reporte', '1 a N', 'Un revisor verifica o rechaza muchos reportes.'],
    ['Categoría — Reporte', '1 a N', 'Un reclamo de cobro indica la categoría de pasajero afectada.'],
  ];
  const logico = [
    ['Relación', 'Atributos (PK subrayada en el texto: primera columna; FK con →)', 'Claves y restricciones'],
    ['usuario', 'id, nombre, email, password_hash, rol, activo', 'PK id; UNIQUE email; CHECK rol ∈ {ADMIN, REVISOR, TRANSPORTISTA}'],
    ['categoria_pasajero', 'id, nombre, descripcion', 'PK id; UNIQUE nombre'],
    ['tarifa', 'id, categoria_id →, monto, vigente_desde, norma_respaldo, fuente, actualizado_en', 'PK id; UNIQUE categoria_id; CHECK monto ≥ 0'],
    ['historial_tarifa', 'id, tarifa_id →, monto_anterior, monto_nuevo, usuario_id →, fecha', 'PK id; FK tarifa (CASCADE) y usuario'],
    ['linea', 'id, numero, nombre, operador, fuente, estado, actualizado_en', 'PK id; UNIQUE numero; CHECK estado ∈ {ACTIVA, INACTIVA}'],
    ['ruta', 'id, linea_id →, sentido, trazado', 'PK id; UNIQUE (linea_id, sentido); CHECK sentido'],
    ['parada', 'id, nombre, zona, latitud, longitud, tipo', 'PK id; CHECK latitud y longitud; CHECK tipo'],
    ['ruta_parada', 'id, ruta_id →, parada_id →, orden', 'PK id; UNIQUE (ruta_id, orden); UNIQUE (ruta_id, parada_id); FK parada RESTRICT'],
    ['horario', 'id, linea_id →, dia, hora_inicio, hora_fin, frecuencia_min', 'PK id; UNIQUE (linea_id, dia); CHECK dia 1..7, frecuencia > 0'],
    ['micro', 'id, placa, interno, capacidad_maxima, estado, linea_id →', 'PK id; UNIQUE placa; UNIQUE (linea_id, interno); CHECK capacidad > 0'],
    ['reporte', 'id, codigo, tipo, linea_id →, fecha_suceso, descripcion, contacto, estado, observacion, revisado_por →, fecha_revision, fecha_registro, interno, hora_cobro, monto_cobrado, categoria_id →, tipo_incidente, lugar', 'PK id; UNIQUE codigo; CHECK tipo, estado, campos por tipo y revisión completa'],
  ];
  const fisico = [
    ['Aspecto', 'Decisión'],
    ['Motor y versión', 'MySQL 8.4 con InnoDB (transacciones y claves foráneas).'],
    ['Base de datos', '«micrito_scz» para el sistema y «micrito_scz_test» para las pruebas automáticas.'],
    ['Usuario de la aplicación', '«micrito», con permisos solo sobre esas dos bases (script mysql-setup.sql).'],
    ['Claves primarias', 'Enteros AUTO_INCREMENT en todas las tablas.'],
    ['Textos', 'VARCHAR con longitud acotada; descripciones de hasta 500 caracteres; trazado de ruta en TEXT (JSON opcional).'],
    ['Dinero', 'DECIMAL(8,2) para tarifas y montos, para evitar errores de redondeo.'],
    ['Coordenadas', 'DOUBLE para latitud y longitud.'],
    ['Eliminación en cascada', 'Al borrar una línea se borran sus rutas, horarios y reportes; al borrar una ruta, sus paradas asociadas. Las paradas usadas en una ruta no se pueden borrar (RESTRICT).'],
    ['Índices', 'idx_ruta_parada_parada, idx_reporte_estado (estado, tipo) e idx_reporte_linea, para la bandeja del revisor y las consultas por parada.'],
    ['Scripts', 'schema.sql (estructura), seed.sql (datos de ejemplo) y mysql-setup.sql (creación de bases y usuario). npm run db:init los ejecuta.'],
  ];
  const ddl = `CREATE TABLE linea (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  numero         VARCHAR(10)  NOT NULL UNIQUE,            -- RN-01
  nombre         VARCHAR(120) NOT NULL,
  operador       VARCHAR(120) NOT NULL,
  fuente         VARCHAR(150) NOT NULL,
  estado         VARCHAR(10)  NOT NULL DEFAULT 'INACTIVA',
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_linea_estado CHECK (estado IN ('ACTIVA','INACTIVA'))
) ENGINE=InnoDB;

CREATE TABLE ruta_parada (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  ruta_id   INT NOT NULL,
  parada_id INT NOT NULL,
  orden     INT NOT NULL,
  CONSTRAINT fk_rp_ruta   FOREIGN KEY (ruta_id)   REFERENCES ruta(id)   ON DELETE CASCADE,
  CONSTRAINT fk_rp_parada FOREIGN KEY (parada_id) REFERENCES parada(id) ON DELETE RESTRICT,  -- RN-05
  CONSTRAINT uq_rp_orden  UNIQUE (ruta_id, orden),                                           -- RN-03
  CONSTRAINT uq_rp_parada UNIQUE (ruta_id, parada_id),
  CONSTRAINT ck_rp_orden  CHECK (orden >= 1)
) ENGINE=InnoDB;

CREATE TABLE micro (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  placa            VARCHAR(15) NOT NULL UNIQUE,                                   -- RN-14
  interno          VARCHAR(10) NULL,
  capacidad_maxima INT NOT NULL,
  estado           VARCHAR(13) NOT NULL DEFAULT 'ACTIVO',
  linea_id         INT NULL,
  CONSTRAINT fk_micro_linea FOREIGN KEY (linea_id) REFERENCES linea(id) ON DELETE SET NULL,
  CONSTRAINT uq_micro_interno UNIQUE (linea_id, interno),                          -- RN-15
  CONSTRAINT ck_micro_cap CHECK (capacidad_maxima > 0)
) ENGINE=InnoDB;`;
  return [
    H1('Diseño de la Base de Datos'),
    body('El diseño de la base de datos se desarrolló en tres niveles: el modelo conceptual, que describe las entidades del dominio y sus relaciones sin pensar en un gestor concreto; el modelo lógico, que lo traduce a relaciones con claves y restricciones; y el modelo físico, que lo implementa en MySQL 8.4. El punto de partida fue el diagrama de clases de la Actividad 3.'),
    H2('Modelo Conceptual'),
    body('El dominio de MICRITO-SCZ tiene once entidades (@T(ent)) y diez relaciones (@T(rel)). El diagrama de entidad-relación (@F(er)) las muestra con sus atributos y cardinalidades.'),
    ...tab('Entidades del Modelo Conceptual', 'ent', entidades, { widths: [1700, 3300, 4026] }),
    ...tab('Relaciones del Modelo Conceptual', 'rel', rel, { widths: [2600, 1900, 4526] }),
    ...fig('Diagrama Entidad-Relación de MICRITO-SCZ', 'er', IMG + 'er.png', 'Elaboración propia a partir de database/schema.sql. La relación entre ruta y parada es de muchos a muchos y se resuelve con la tabla ruta_parada.', { maxW: 600, maxH: 700 }),
    body('Dos decisiones del modelo merecen explicación. Primera, la clase abstracta Reporte con sus especializaciones ReporteCobro e Incidente se implementó como una sola tabla con un discriminador «tipo» y restricciones CHECK que exigen los campos propios de cada tipo; esa estrategia evita uniones innecesarias en la bandeja del revisor. Segunda, el pasajero no es una entidad: consulta sin cuenta, y su contacto es un dato opcional del reporte que nunca se publica.'),
    H2('Modelo Lógico'),
    body('El modelo lógico (@T(log)) está en tercera forma normal: cada tabla describe un único concepto, los atributos dependen solo de la clave primaria y no hay datos repetidos. El historial de tarifas se separa de la tarifa vigente para no perder los valores anteriores, y la relación de muchos a muchos entre rutas y paradas se resuelve con ruta_parada, que además guarda el orden.'),
    ...tab('Esquema Relacional de MICRITO-SCZ', 'log', logico, { widths: [1500, 4200, 3326], size: 17 }),
    H2('Modelo Físico'),
    body('El modelo físico se implementa con los scripts del repositorio. La @T(fis) resume las decisiones de implementación y el @F(ddl) muestra un fragmento del script schema.sql en el que cada restricción respalda una regla de negocio.'),
    ...tab('Decisiones del Modelo Físico en MySQL', 'fis', fisico, { widths: [2200, 6826] }),
    ...capFigura('Fragmento del Script schema.sql con las Restricciones de las Reglas de Negocio', 'ddl'),
    ...codigo(ddl, 15),
    nota('Elaboración propia. Los comentarios con «RN» indican la regla de negocio que respalda cada restricción.'),
    H2('Datos de Ejemplo'),
    body('El script seed.sql carga los datos necesarios para demostrar el sistema: doce paradas de Santa Cruz de la Sierra (entre ellas la Plaza 24 de Septiembre, la Terminal Bimodal, el Mercado Abasto, Plan 3000 y Equipetrol), cinco líneas activas con su ruta de ida y vuelta, una línea inactiva sin recorrido para demostrar la regla RN-02, las ocho categorías de pasajero con las tarifas de la Ley Autonómica Municipal N.º 1913, cuatro micros con su interno, dos usuarios del personal y dos reportes de ejemplo. Los datos de líneas, operadores y horarios son de prueba y deben validarse con los operadores y la autoridad antes de un uso real.'),
  ];
}

module.exports = { introduccion, objetivos, estadoMvp, reglasNegocio, interfaces, arquitectura, baseDatos, fig, tab };


