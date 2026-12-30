#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-happy365-ce6fc}"
REGION="${REGION:-europe-north1}"
STATE_BUCKET="${STATE_BUCKET:-${PROJECT_ID}-tfstate}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Bootstrapping Happy365 infrastructure in ${PROJECT_ID}"

gcloud config set project "${PROJECT_ID}"
gcloud services enable \
  storage.googleapis.com \
  serviceusage.googleapis.com \
  cloudresourcemanager.googleapis.com \
  iam.googleapis.com

if ! gcloud storage buckets describe "gs://${STATE_BUCKET}" >/dev/null 2>&1; then
  gcloud storage buckets create "gs://${STATE_BUCKET}" \
    --project="${PROJECT_ID}" \
    --location="${REGION}" \
    --uniform-bucket-level-access
fi

cd "${ROOT_DIR}"
terraform init -input=false

if ! terraform state list | grep -qx 'google_firebase_project.default'; then
  terraform import google_firebase_project.default "projects/${PROJECT_ID}" || true
fi

if ! terraform state list | grep -qx 'google_firebase_hosting_site.web'; then
  terraform import google_firebase_hosting_site.web "projects/${PROJECT_ID}/sites/${PROJECT_ID}" || true
fi

terraform apply -input=false -auto-approve

echo
echo "Add these GitHub Actions variables if you want to override workflow defaults:"
terraform output
