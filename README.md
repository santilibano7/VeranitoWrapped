# Veranito Wrapped

Una historia interactiva del año de un grupo, con rankings, juegos, tarjetas PNG y recorridos individuales. La interfaz usa TypeScript, Vite, SVG, GSAP y Web Audio. El procesamiento se hace en Python antes de servir la aplicación.

**El repositorio contiene exclusivamente código y documentación.** Los nombres, el guion editorial, las citas, las tarjetas y los cálculos privados se mantienen fuera de Git. Un clon limpio puede compilar y validar el servidor sin ellos. Para ver las historias hace falta la selección privada.

## Compilar y validar el código

Usar Node 22.20 o más reciente dentro de la rama 22, npm y Git.

```sh
npm ci
npm run build
npm run test:ci
```

## Ejecutar con datos autorizados

Ubicar la selección aprobada en `private/wrapped.json`. Desde la raíz, `npm start` sirve el build en [127.0.0.1:8080](http://127.0.0.1:8080). La app no arranca en producción si falta el archivo. Para trabajar con recarga en vivo usar `npm run dev`. La vista previa local se inicia con `npm run preview` en [127.0.0.1:4173](http://127.0.0.1:4173). No compartir estos servidores por red ni túneles.

La navegación admite gestos, flechas de teclado y botones. Se puede elegir un perfil, abrir el recorrido grupal, volver atrás y reiniciar desde el menú. El sonido es opcional. Compartir usa la hoja nativa si está disponible y descarga el PNG en caso contrario.

## Regenerar los datos y correr las pruebas completas

Se necesita el original `chat.txt` y el guion local revisado `private/editorial_2026.json`. Con Python 3.14 en un entorno virtual, ejecutar desde la raíz del proyecto.

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium webkit
npm run analyze
npm run build
npm test
```

El análisis valida las referencias antes de escribir `private/wrapped.json`. Las pruebas generan tarjetas locales en `private/cards/`. No copiar el original ni el guion a la imagen o a un runner. La [documentación de arquitectura](docs/arquitectura.md) explica el formato de entrada y cómo actualizar una edición.

## Despliegue

El [workflow de GitHub Actions](.github/workflows/deploy.yml) valida cada push a `main` y permite ejecución manual. El trabajo de despliegue se activa cuando estén configuradas las tres variables del repositorio. Requiere un servicio de Cloud Run con IAP, un secreto de datos y federación de identidades para GitHub. La [guía de puesta en marcha](infra/GCP.md) incluye la configuración inicial y las comprobaciones de acceso.
