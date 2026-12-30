resource "google_artifact_registry_repository" "api" {
  location      = var.region
  repository_id = var.artifact_repository_id
  description   = "Happy365 API container images"
  format        = "DOCKER"

  depends_on = [google_project_service.required]
}
