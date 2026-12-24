# Mi carrera

Página para ver qué finales puedo rendir, qué materias me falta cursar y cuáles ya aprobé en la Licenciatura en Diseño y Producción Multimedial (UNLaR, plan 2013).

Al marcar una materia como aprobada o regular, la página recalcula las correlativas y muestra qué se habilita. Esos cambios se guardan solo en el navegador.

## Actualizar los datos

Los estados están en `plan.js`. Cambiá la letra de la materia y guardá:

- `A`: final aprobado
- `R`: regular, falta el final
- `P`: sin cursar

Cambiá también `FECHA`: así el navegador descarta los cambios guardados y toma los datos nuevos.

## Archivos

- `index.html`: estructura
- `estilos.css`: diseño
- `plan.js`: materias, correlativas y cálculo
- `app.js`: interacción
