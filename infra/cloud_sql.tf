resource "random_password" "db" {
  length  = 24
  special = false
}

resource "google_sql_database_instance" "api" {
  name             = "happy365-db"
  database_version = "POSTGRES_16"
  region           = var.region

  settings {
    # POSTGRES_16 defaults to ENTERPRISE_PLUS, which rejects shared-core tiers.
    edition           = "ENTERPRISE"
    tier              = "db-f1-micro"
    availability_type = "ZONAL"
    disk_size         = 10
    disk_autoresize   = true

    ip_configuration {
      ipv4_enabled = true
    }

    backup_configuration {
      enabled = true
    }
  }

  deletion_protection = false

  depends_on = [google_project_service.required]
}

resource "google_sql_database" "api" {
  name     = "happy365"
  instance = google_sql_database_instance.api.name
}

resource "google_sql_user" "api" {
  name     = "happy365"
  instance = google_sql_database_instance.api.name
  password = random_password.db.result
}

resource "google_secret_manager_secret" "database_url" {
  secret_id = "happy365-database-url"

  replication {
    auto {}
  }

  depends_on = [google_project_service.required]
}

resource "google_secret_manager_secret_version" "database_url" {
  secret = google_secret_manager_secret.database_url.id
  secret_data = format(
    "postgresql://%s:%s@localhost/%s?host=/cloudsql/%s",
    google_sql_user.api.name,
    random_password.db.result,
    google_sql_database.api.name,
    google_sql_database_instance.api.connection_name,
  )
}

resource "google_secret_manager_secret_iam_member" "api_database_url" {
  secret_id = google_secret_manager_secret.database_url.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.api.email}"
}

resource "google_project_iam_member" "api_cloudsql" {
  project = var.project_id
  role    = "roles/cloudsql.client"
  member  = "serviceAccount:${google_service_account.api.email}"
}
