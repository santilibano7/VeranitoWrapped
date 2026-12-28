#!/usr/bin/env bash
set -euo pipefail
: "${PROJECT:?}" "${DATA_VERSION:?}" "${REGION:?}" "${SERVICE:?}" "${GITHUB_SHA:?}"
[[ "$DATA_VERSION" =~ ^[1-9][0-9]*$ ]] || { echo "Versión de datos inválida"; exit 1; }
registry="${REGION}-docker.pkg.dev"
image="$registry/$PROJECT/veranito/$SERVICE:$GITHUB_SHA"

check_access() {
  local result
  result=$(curl -fsS -H "Authorization: Bearer $(gcloud auth print-access-token)" \
    "https://run.googleapis.com/v2/projects/$PROJECT/locations/$REGION/services/$SERVICE")
  jq -e '.iapEnabled == true and .invokerIamDisabled != true' <<<"$result" >/dev/null || {
    echo 'El servicio necesita IAP y verificación de IAM. No se puede continuar.'
    exit 1
  }
}

check_access
gcloud auth configure-docker "$registry" --quiet
docker tag veranito:release "$image"
docker push "$image"
digest=$(docker inspect --format '{{index .RepoDigests 0}}' "$image")
[[ "$digest" == "${image%:*}@sha256:"* ]]
gcloud run services update "$SERVICE" --project="$PROJECT" --region="$REGION" \
  --image="$digest" --iap --quiet \
  --update-secrets="/var/run/veranito/wrapped.json=veranito-data:$DATA_VERSION"
check_access
url=$(gcloud run services describe "$SERVICE" --project="$PROJECT" --region="$REGION" --format='value(status.url)')
for path in / /wrapped.json; do
  code=$(curl -sS --max-time 25 -o /dev/null -w '%{http_code}' "$url$path")
  case "$code" in
    302|303|307|401|403) ;;
    *) echo "Respuesta inesperada sin sesión en $path (HTTP $code)"; exit 1 ;;
  esac
done
