# Cloud Run privado y autodeploy

La región configurada es `us-central1`. El servicio `veranito-wrapped-2026` usa IAP directo y un volumen privado de Secret Manager. Los pushes a `main` actualizan la imagen mediante GitHub Actions. GitHub no almacena el JSON ni una clave de cuenta de servicio.

## 1. Crear los recursos una vez

Elegí un **proyecto dedicado con facturación activa**. Usá una cuenta administradora del proyecto y verificá que no herede accesos amplios a IAP o Cloud Run. Los comandos de esta guía crean recursos facturables. Ejecutalos únicamente cuando quieras habilitar el hosting.

En [Cloud Shell](https://shell.cloud.google.com/) cloná el repositorio publicado, revisá el script y ejecutalo con el ID de proyecto, no con el nombre visible.

```bash
git clone https://github.com/santilibano7/VeranitoWrapped.git
cd VeranitoWrapped
read -rp "ID del proyecto: " PROJECT
bash infra/setup.sh "$PROJECT"
```

El script crea un repositorio privado de Artifact Registry, las cuentas `veranito-static` y `veranito-ci`, un secreto vacío, la [federación de identidades](https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines) y el servicio de Cloud Run con una imagen de bienvenida sin datos. El servicio arranca privado, con mínimo cero y máximo dos instancias. Guardá el ID y el número de proyecto impresos. Es un script de alta inicial. Si falla una operación por propagación de IAM, esperá y retomá desde el comando fallido con las mismas variables. No borres recursos existentes para repetir el alta.

La confianza de GitHub se limita por IDs del repositorio y su propietario, referencia del workflow, eventos y rama. Un fork no recibe permisos. Si cambia el propietario o el repositorio, revisar esos valores. Solo la identidad de ejecución recibe lectura del secreto. La de CI tiene escritura en el registro, actualización del servicio y permiso de uso de la identidad de ejecución. Quien puede desplegar código puede, indirectamente, leer los datos. Protegé `main` y limitá los permisos de escritura y edición de workflows.

## 2. Configurar IAP antes de cargar los datos

En [Cloud Run](https://console.cloud.google.com/run) abrí el servicio, sección **Seguridad**, exigí autenticación y habilitá **Identity-Aware Proxy** directamente en el servicio. Mantené la verificación de IAM y permití que la consola otorgue invocación al agente de servicio de IAP. No concedas invocación pública.

Para Gmail personal o proyectos sin organización, completá el flujo de cliente OAuth personalizado con audiencia externa que ofrece la consola. Configurá el correo de soporte y agregá usuarios de prueba cuando corresponda. La [guía oficial de IAP](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run) describe también el alta manual del cliente.

En **IAP → Editar política**, agregá solo las cuentas autorizadas con `roles/iap.httpsResourceAccessor`. También podés repetir en Cloud Shell por cada cuenta lo siguiente.

```bash
read -rp "Correo autorizado: " EMAIL
gcloud iap web add-iam-policy-binding --project="$PROJECT" --region=us-central1 \
  --resource-type=cloud-run --service=veranito-wrapped-2026 \
  --member="user:$EMAIL" --role=roles/iap.httpsResourceAccessor
gcloud run services get-iam-policy veranito-wrapped-2026 --region=us-central1 --project="$PROJECT"
gcloud iap web get-iam-policy --project="$PROJECT" --region=us-central1 \
  --resource-type=cloud-run --service=veranito-wrapped-2026
```

Revisá que no haya `allUsers`, `allAuthenticatedUsers` ni dominios enteros. El agente `service-NUMERO@gcp-sa-iap.iam.gserviceaccount.com` necesita `roles/run.invoker` en este servicio. Probá la URL de Cloud Run en incógnito, con una cuenta invitada y con otra que no tenga permiso. Solo la invitada debe ver el contenido. Si WhatsApp abre un navegador integrado que Google rechaza, usar Chrome o Safari.

## 3. Cargar únicamente la selección privada

En la PC de origen, después del análisis y la revisión, abrí [Secret Manager](https://console.cloud.google.com/security/secret-manager), elegí el proyecto, abrí `veranito-data` y agregá una versión mediante **Subir archivo**. Seleccioná exclusivamente `private/wrapped.json`. No subir `chat.txt`, el índice, el guion ni el resto de la carpeta. Anotá el número de versión. Como alternativa, si instalaste gcloud en la PC, podés hacerlo desde PowerShell.

```powershell
$project = Read-Host 'ID del proyecto'
gcloud secrets versions add veranito-data --project=$project --data-file=private/wrapped.json
```

La app lee el [volumen privado](https://docs.cloud.google.com/run/docs/configuring/services/secrets) al arrancar. El [límite por versión](https://docs.cloud.google.com/secret-manager/quotas) es 64 KiB. Se fija una versión numérica para que cada revisión use los mismos datos en todos los arranques.

## 4. Activar GitHub Actions

En [Settings → Secrets and variables → Actions → Variables](https://github.com/santilibano7/VeranitoWrapped/settings/variables/actions) crear tres **Repository variables**. No son secretos ni variables de un Environment.

| Variable | Valor |
| --- | --- |
| `GCP_PROJECT_ID` | ID de proyecto |
| `GCP_PROJECT_NUMBER` | Número de proyecto |
| `GCP_DATA_VERSION` | Número entero de la versión aprobada del secreto |

En [Actions](https://github.com/santilibano7/VeranitoWrapped/actions/workflows/deploy.yml) elegir **Run workflow** sobre `main` para el primer despliegue. Después, cada push a `main` lo inicia. Un cambio de variable por sí solo no lo dispara. Si falta una variable, el workflow valida el build y omite el deploy.

El workflow usa [OIDC de GitHub](https://github.com/google-github-actions/auth), comprueba IAP y la verificación IAM, publica la imagen y [actualiza la revisión](https://docs.cloud.google.com/sdk/gcloud/reference/run/services/update) con su digest y el secreto montado. Después comprueba que tanto `/` como `/wrapped.json` rechacen el acceso sin sesión o redirijan a la autenticación. Volvé a probar el ingreso con y sin permisos antes de circular la URL.

## Mantenimiento y costos

- Para actualizar el contenido, creá una nueva versión del secreto, ajustá `GCP_DATA_VERSION` y ejecutá el workflow. Conservá la versión anterior mientras pueda ser necesario revertir la revisión desde Cloud Run.
- Para quitar acceso, retirale a la persona el rol de usuario web de IAP y verificá permisos heredados. Las capturas y descargas ya realizadas no se pueden revocar.
- Para un grupo chico, estimación orientativa de **USD 0 a 1 al mes** si quedan cuotas disponibles. [Cloud Run](https://cloud.google.com/run/pricing) cobra por uso, [IAP básico](https://cloud.google.com/iap/pricing) no requiere balanceador ni funciones premium, [Secret Manager](https://cloud.google.com/secret-manager/pricing) incluye seis versiones activas gratuitas y [Artifact Registry](https://cloud.google.com/artifact-registry/pricing) incluye 0,5 GiB-mes. Las cuotas se comparten a nivel de facturación. Revisá imágenes acumuladas, transferencia, versiones, registros y posibles cargos de escaneo. Configurá una alerta de presupuesto. La alerta no impone un límite.
