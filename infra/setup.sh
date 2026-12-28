#!/usr/bin/env bash
# Una sola vez en un proyecto dedicado, desde Cloud Shell. No lee archivos personales.
set -euo pipefail
project=${1:?Indicá el ID del proyecto de GCP como argumento}
[[ "$project" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]]
region=us-central1
service=veranito-wrapped-2026
repo_id=1515606497
owner_id=88988415
number=$(gcloud projects describe "$project" --format='value(projectNumber)')
echo "Proyecto $project (número $number). Se crearán recursos y permisos de despliegue."
read -rp 'Para continuar escribí el ID del proyecto: ' confirmation
[[ "$confirmation" == "$project" ]] || exit 1
export CLOUDSDK_CORE_PROJECT="$project"
gcloud services enable iam.googleapis.com run.googleapis.com artifactregistry.googleapis.com \
  secretmanager.googleapis.com iamcredentials.googleapis.com sts.googleapis.com iap.googleapis.com
gcloud iam service-accounts create veranito-static --display-name='Veranito Cloud Run'
gcloud iam service-accounts create veranito-ci --display-name='Veranito Actions'
runtime="veranito-static@$project.iam.gserviceaccount.com"
ci="veranito-ci@$project.iam.gserviceaccount.com"
gcloud artifacts repositories create veranito --repository-format=docker --location="$region"
gcloud secrets create veranito-data --replication-policy=automatic
gcloud iam workload-identity-pools create veranito --location=global
condition="assertion.repository_id=='$repo_id' && assertion.repository_owner_id=='$owner_id' && assertion.ref=='refs/heads/main' && assertion.workflow_ref=='santilibano7/VeranitoWrapped/.github/workflows/deploy.yml@refs/heads/main' && (assertion.event_name=='push' || assertion.event_name=='workflow_dispatch')"
gcloud iam workload-identity-pools providers create-oidc github \
  --location=global --workload-identity-pool=veranito \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
  --attribute-condition="$condition"
gcloud iam service-accounts add-iam-policy-binding "$ci" \
  --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/veranito/attribute.repository_id/$repo_id" \
  --role=roles/iam.workloadIdentityUser
gcloud secrets add-iam-policy-binding veranito-data --member="serviceAccount:$runtime" --role=roles/secretmanager.secretAccessor
gcloud iam service-accounts add-iam-policy-binding "$runtime" --member="serviceAccount:$ci" --role=roles/iam.serviceAccountUser
gcloud artifacts repositories add-iam-policy-binding veranito --location="$region" \
  --member="serviceAccount:$ci" --role=roles/artifactregistry.writer
# Arranque privado sin datos. Habilitar IAP en consola antes del primer despliegue.
gcloud run deploy "$service" --region="$region" --image=us-docker.pkg.dev/cloudrun/container/hello \
  --service-account="$runtime" --no-allow-unauthenticated --cpu=1 --memory=256Mi \
  --min=0 --max=2 --concurrency=40 --cpu-throttling --port=8080 --quiet
gcloud run services add-iam-policy-binding "$service" --region="$region" \
  --member="serviceAccount:$ci" --role=roles/run.developer
printf 'GCP_PROJECT_ID=%s\nGCP_PROJECT_NUMBER=%s\n' "$project" "$number"
echo 'Continuá en infra/GCP.md. Faltan IAP, la primera versión de datos y las variables en GitHub.'
