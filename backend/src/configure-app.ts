import { INestApplication, ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function configureApp(app: INestApplication): void {
  app.enableCors({
    origin: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Browser-Id"],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Happy365 API")
    .setDescription(
      "REST API for daily happiness-task assignment, completion, and progress.",
    )
    .setVersion("0.0.1")
    .addTag("Health", "Service health checks")
    .addTag("Auth", "Guest browser identity and optional Google sign-in")
    .addTag("Tasks", "Task catalog and daily assignments")
    .addTag("Calendar", "Practice history, check-ins, and upcoming tasks")
    .addBearerAuth()
    .addServer("http://localhost:8787", "Local development")
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document, {
    jsonDocumentUrl: "openapi.json",
    customSiteTitle: "Happy365 API Docs",
  });
}
