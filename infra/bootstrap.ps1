$ErrorActionPreference = "Continue"

$ProjectId = if ($env:PROJECT_ID) { $env:PROJECT_ID } else { "happy365-ce6fc" }
$Region = if ($env:REGION) { $env:REGION } else { "europe-north1" }
$StateBucket = if ($env:STATE_BUCKET) { $env:STATE_BUCKET } else { "$ProjectId-tfstate" }
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Bootstrapping Happy365 infrastructure in $ProjectId"

gcloud config set project $ProjectId
if ($LASTEXITCODE -ne 0) { throw "gcloud config set project failed" }

gcloud services enable `
  storage.googleapis.com `
  serviceusage.googleapis.com `
  cloudresourcemanager.googleapis.com `
  iam.googleapis.com
if ($LASTEXITCODE -ne 0) { throw "Failed to enable bootstrap Google APIs" }

gcloud storage buckets describe "gs://$StateBucket" | Out-Null
if ($LASTEXITCODE -ne 0) {
  gcloud storage buckets create "gs://$StateBucket" `
    --project=$ProjectId `
    --location=$Region `
    --uniform-bucket-level-access
  if ($LASTEXITCODE -ne 0) { throw "Failed to create Terraform state bucket" }
}

Set-Location $RootDir
terraform init -input=false
if ($LASTEXITCODE -ne 0) { throw "terraform init failed" }

$state = terraform state list
if ($state -notcontains "google_firebase_project.default") {
  terraform import google_firebase_project.default "projects/$ProjectId"
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Firebase project is not imported yet; Terraform will create or adopt it on apply."
  }
}
if ($state -notcontains "google_firebase_hosting_site.web") {
  terraform import google_firebase_hosting_site.web "projects/$ProjectId/sites/$ProjectId"
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Firebase Hosting site is not imported yet; Terraform will create it on apply."
  }
}

terraform apply -input=false -auto-approve
if ($LASTEXITCODE -ne 0) { throw "terraform apply failed" }

Write-Host ""
Write-Host "GitHub Actions deploy is ready after these files are committed and pushed to main."
terraform output
