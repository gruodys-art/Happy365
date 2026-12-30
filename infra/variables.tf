variable "project_id" {
  description = "Google Cloud / Firebase project ID."
  type        = string
  default     = "happy365-ce6fc"
}

variable "project_number" {
  description = "Google Cloud project number, used by Workload Identity Federation."
  type        = string
  default     = "463290317442"
}

variable "region" {
  description = "Region for Cloud Run and Artifact Registry."
  type        = string
  default     = "europe-north1"
}

variable "github_owner" {
  description = "GitHub owner allowed to deploy through Workload Identity Federation."
  type        = string
  default     = "gruodys-art"
}

variable "github_repo" {
  description = "GitHub repository allowed to deploy through Workload Identity Federation."
  type        = string
  default     = "Happy365"
}

variable "github_branch" {
  description = "Git branch allowed to deploy."
  type        = string
  default     = "main"
}

variable "api_service_name" {
  description = "Cloud Run service name for the NestJS API."
  type        = string
  default     = "happy365-api"
}

variable "artifact_repository_id" {
  description = "Artifact Registry Docker repository ID."
  type        = string
  default     = "happy365"
}

variable "google_client_id" {
  description = "Public Google OAuth web client ID for optional website sign-in."
  type        = string
  default     = ""
}
