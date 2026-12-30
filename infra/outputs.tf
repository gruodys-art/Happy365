output "project_id" {
  value = var.project_id
}

output "region" {
  value = var.region
}

output "api_url" {
  description = "Public Cloud Run URL for the NestJS API."
  value       = google_cloud_run_v2_service.api.uri
}

output "hosting_url" {
  description = "Default Firebase Hosting URL for the Expo web app."
  value       = google_firebase_hosting_site.web.default_url
}

output "artifact_registry_repository" {
  value = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.api.repository_id}"
}

output "workload_identity_provider" {
  value = google_iam_workload_identity_pool_provider.github.name
}

output "github_deployer_service_account" {
  value = google_service_account.github_deployer.email
}

output "api_runtime_service_account" {
  value = google_service_account.api.email
}
