// Datos del plan 2013 (SIU Guaraní, 24/12/2026).
// estado: "A" = final aprobado, "R" = regular (falta el final), "P" = sin cursar o a recursar.
// Para actualizar la página para siempre, cambiá la letra de la materia acá.
const FECHA = "24/12/2026";
const PLAN = [
  // [código, materia, año, período, estado, correlativas]
  [1,"Historia del Arte y el Diseño",1,"Anual","A",[]],
  [2,"Diseño Gráfico",1,"Anual","A",[]],
  [3,"Fotografía e Iluminación",1,"Anual","A",[]],
  [4,"Inglés I",1,"Anual","A",[]],
  [5,"Informática",1,"1.º cuatr.","A",[]],
  [6,"Comunicación",1,"1.º cuatr.","A",[]],
  [7,"Fundamentos de Programación",1,"2.º cuatr.","A",[5,6]],
  [8,"Semiótica de la Imagen",1,"2.º cuatr.","A",[6]],
  [9,"Redes Multimediales",1,"2.º cuatr.","A",[5]],
  [10,"Sonido I",1,"2.º cuatr.","A",[5,6]],
  [11,"Expresión Oral y Escrita",2,"Anual","A",[4]],
  [12,"Programación I",2,"1.º cuatr.","A",[7,9]],
  [13,"Imagen Digital I",2,"1.º cuatr.","A",[2,3]],
  [14,"Inglés II",2,"1.º cuatr.","A",[4]],
  [15,"Sonido II",2,"1.º cuatr.","A",[9,10]],
  [16,"Introducción a la Publicidad",2,"1.º cuatr.","A",[1,2,8]],
  [17,"Imagen Digital II",2,"2.º cuatr.","A",[12,13]],
  [18,"Aplicaciones Multimediales I",2,"2.º cuatr.","A",[12,13,15]],
  [19,"Narrativa y Guion",2,"2.º cuatr.","A",[13,15]],
  [20,"Arquitectura de la Información",2,"2.º cuatr.","A",[14,16]],
  [21,"Programación II",2,"2.º cuatr.","A",[12,14]],
  // La 22 es la única con requisitos distintos para cursar y para aprobar.
  [22,"Aplicaciones Multimediales II",3,"1.º cuatr.","R",[11,17,18],[11,16,17]],
  [23,"Animación",3,"1.º cuatr.","A",[17,18,21]],
  [24,"Historia del Cine",3,"1.º cuatr.","R",[11,19,20]],
  [25,"Marketing Digital",3,"1.º cuatr.","A",[18,21]],
  [26,"Técnicas Audiovisuales I",3,"1.º cuatr.","A",[17,18]],
  [27,"Desarrollo de Aplicaciones Multimediales",3,"2.º cuatr.","R",[22,23]],
  [28,"Técnicas Audiovisuales II",3,"2.º cuatr.","R",[23,26]],
  [29,"Gestión de Empresas de Diseño",3,"2.º cuatr.","R",[24,25]],
  [30,"Montaje, Edición y Postproducción",3,"2.º cuatr.","R",[24,26]],
  [31,"Animación Digital",3,"2.º cuatr.","A",[23,26]],
  [32,"Seminario de Actualización I",3,"2.º cuatr.","R",[22,25]],
  [33,"Electiva I: Diseño de Portfolios",3,"No figura","R",[22,23,25]],
  [34,"Televisión Digital y Nuevos Medios Multimediales",4,"Anual","P",[28,30]],
  [35,"Diseño y Desarrollo de Video Juegos",4,"Anual","P",[27,31]],
  [36,"Formación de Emprendedores",4,"Anual","R",[29]],
  [37,"Aplicaciones para Tecnologías Móviles",4,"1.º cuatr.","R",[27,31]],
  [38,"Ética y Principios Jurídicos del Diseño",4,"1.º cuatr.","R",[29,30]],
  [39,"Filosofía de las Artes Multimediales",4,"1.º cuatr.","R",[32,33]],
  [40,"Producción y Dirección Artística",4,"1.º cuatr.","R",[30,33]],
  [41,"Investigación Aplicada",4,"2.º cuatr.","P",[38,39]],
  [42,"Tecnologías Multimediales para Desarrollos Educativos",4,"2.º cuatr.","R",[37,38]],
  [43,"Electiva II: Estereoscopia y Cine 3D",4,"2.º cuatr.","R",[39,40]],
  [44,"Seminario de Actualización II",4,"2.º cuatr.","R",[37,39]],
  [45,"Trabajo Final de Carrera",4,"Anual","P",[34,35,36,41,42,43,44]],
].map(([id,nombre,anio,periodo,estado,cursar,aprobar]) => ({id,nombre,anio,periodo,estado,cursar,aprobar:aprobar||cursar}));

const POR_ID = Object.fromEntries(PLAN.map(m => [m.id, m]));
const cod = id => String(id).padStart(2, "0");

// e = { id: "A" | "R" | "P" }
function calcular(e) {
  const faltaFinal = m => m.aprobar.filter(c => e[c] !== "A");
  const faltaCursar = m => m.cursar.filter(c => e[c] === "P");
  const reg = PLAN.filter(m => e[m.id] === "R"), pend = PLAN.filter(m => e[m.id] === "P");
  const r = {
    aprobadas: PLAN.filter(m => e[m.id] === "A"), regulares: reg, pendientes: pend,
    rendir: reg.filter(m => !faltaFinal(m).length), noRendir: reg.filter(m => faltaFinal(m).length),
    cursar: pend.filter(m => !faltaCursar(m).length), noCursar: pend.filter(m => faltaCursar(m).length),
    faltaFinal, faltaCursar, tandas: [],
  };
  // Qué finales se destraban apenas se aprueba solo este
  r.destraba = m => r.noRendir.filter(x => { const f = faltaFinal(x); return f.length === 1 && f[0] === m.id; });
  // Orden: en cada tanda, todo lo que ya se puede rendir
  const s = { ...e };
  for (;;) {
    const t = PLAN.filter(m => s[m.id] === "R" && m.aprobar.every(c => s[c] === "A"));
    if (!t.length) break;
    t.forEach(m => (s[m.id] = "A"));
    r.tandas.push(t);
  }
  return r;
}
if (typeof module !== "undefined") module.exports = { PLAN, calcular, POR_ID, cod };
