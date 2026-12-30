import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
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
    .addTag("Tasks", "Task catalog and daily assignments")
    .addTag("Calendar", "Practice history, check-ins, and upcoming tasks")
    .addServer("http://localhost:8787", "Local development")
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document, {
    jsonDocumentUrl: "openapi.json",
    customSiteTitle: "Happy365 API Docs",
  });

  const port = Number(process.env.PORT ?? 8787);
  await app.listen(port);
  console.log(`Happy365 backend listening on http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
}

void bootstrap();
