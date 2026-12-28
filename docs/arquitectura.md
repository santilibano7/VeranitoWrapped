# Arquitectura y datos privados

## Flujo

1. `scripts/analyze.py` procesa la exportación completa y agrupa intervenciones por año, participante y fecha. El archivo fuente nunca se modifica.
2. En `private/` se crean `stats.json` con métricas, `index.jsonl` con mensajes y referencias, y `discovery.json` con candidatos para la lectura contextual por día, semana y mes.
3. `scripts/publish_data.py` valida una huella del original y otra de los pasajes elegidos. Con las reglas de `scripts/bonus.py` prepara `semantic.json` para auditoría y `wrapped.json` para la experiencia. Ambos quedan en `private/`. Solo el último se utiliza en producción.
4. Vite compila el código en `dist/` sin historias incrustadas. `infra/server.mjs` lee al arrancar la selección de un volumen de Secret Manager en Cloud Run o de la carpeta privada en desarrollo. Sirve una lista cerrada de assets y la ruta `GET /wrapped.json`. Se aplica `private, no-store`. El servidor local solo escucha en loopback.
5. El navegador solicita los datos del mismo origen y crea en memoria las historias. Los PNG se dibujan con Canvas en el dispositivo. No hay base de datos, analítica externa ni llamadas a modelos.

IAP controla el acceso al servicio completo. La elección del perfil es navegación. Cada invitado puede leer los datos de todos los recorridos, hacer capturas y guardar archivos. Una revocación no recupera lo que ya se compartió. Las personas que pueden modificar el código en producción también forman parte del perímetro de confianza.

## Método

La exportación iOS en castellano usa `[d/m/aa, HH:MM:SS] Autor: mensaje` con marcas opcionales de dirección. Las líneas sin cabecera se agregan a la intervención anterior. Un fragmento pegado con exactamente el mismo formato puede resultar ambiguo. Se respeta la hora de la exportación y se desempata por línea. Las llamadas, avisos de sistema, bot, borrados y encabezados vacíos quedan fuera de los totales humanos. Los adjuntos cuentan como intervenciones. Una encuesta vale un mensaje. No se infiere duración de audios ni contenido de archivos.

Los cambios de nombre se extraen de avisos y admiten repeticiones. La interacción inmediata significa dos mensajes consecutivos de distintas personas en hasta 90 segundos. No equivale a una respuesta explícita. La franja pico dura una hora. El primer mensaje del día se calcula después de las exclusiones. La participación se redondea a un decimal.

Para el vocabulario se eliminan enlaces, marcas de edición, opciones de encuesta y etiquetas de adjuntos. Se cuentan palabras, pares contiguos y emojis por grafema. Las firmas personales se miden por mensaje coincidente, salvo preguntas específicas que cuentan repeticiones u otras métricas. La relevancia para lectura se ordena por frecuencia local elevada a 0,65 multiplicada por la proporción sobre el total elevada a 1,35. Se contrastan picos, risas próximas, cambios de nombre y contexto. Las interpretaciones humorísticas son editoriales. Las citas se validan contra el original.

## Guion de una edición

El archivo privado `editorial_AAAA.json` contiene datos, sin código ejecutable. Las referencias son líneas físicas del original, empezando en 1.

| Clave | Contenido |
| --- | --- |
| `NAMES` | Mapa de primer nombre a apodo único |
| `PROFILES` | Por apodo, lista con premio, descripción, expresión regular, etiqueta, título, líneas de dos citas, cierre, líneas de contexto y línea de trivia |
| `BONUS` | Por apodo, lista con regla, argumento, pregunta, explicación y referencia opcional de cita |
| `MONTHS` | Doce listas con título, resumen y números de línea |
| `TITLES`, `FINAL`, `EVIDENCE` | Líneas de cambios de nombre, citas colectivas y evidencia adicional |
| `VOCAB` | Pares de término y patrón para el diccionario |
| `COPY` | Textos de historias colectivas según `web/data.ts` |
| `FILTER` | Expresión regular opcional para omitir términos del índice y la selección sin perder el envío |
| `FINGERPRINT` | Huella de los pasajes elegidos para evitar que otra exportación desplace las citas |

Las reglas disponibles son `stat` para una métrica calculada, `matches` para envíos, `total` para apariciones, `repetitions` para el máximo en un envío, `before` para patrón y hora, `document` para línea y patrón con referencias opcionales, y `score` para el máximo numérico del primer grupo de captura. Los textos de explicación admiten `{count}`, `{total}` y `{quote}`.

Conservar el original y el guion en un respaldo privado. Para actualizar, procesar otra copia con `python scripts/analyze.py 2026` y contrastar el índice con el original. Corregir las líneas y verificar los textos dependientes de fechas, récords y ganadores antes de aceptar cambios en la huella. Ejecutar `python scripts/publish_data.py`, revisar la selección, recompilar y probar. Para otro año, cambiar el argumento del analizador, crear el guion de esa edición y revisar formatos del export, capítulos, estilos y título HTML. Nunca desplegar el JSON anterior si el análisis falla.

## Pruebas y diseño

La CI prueba el servidor en un directorio temporal con datos estructurales mínimos. La suite privada usa el build real, Chromium y WebKit, navegación, juegos, rankings, archivos PNG, pantallas chicas y rutas denegadas. El despliegue requiere además pruebas con cuentas permitidas y externas.

Los contadores y las transiciones usan GSAP con movimiento reducido. La ilustración vectorial se separa de los controles HTML siguiendo la referencia de Looseleaf. La revisión visual tomó criterios de [Unslop, de Damir Sokolovsky](https://github.com/heydamir/unslop). Tipografías locales Oleo Script, Lilita One y DM Sans con Fontsource. Iconos de Lucide.
