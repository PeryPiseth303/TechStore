import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { ValidationPipe, Logger } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import fastifyHelmet from "@fastify/helmet";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import { AppModule } from "./app.module";

async function bootstrap() {
  const logger = new Logger("TechStoreBootstrap");

  // Initialize Fastify adapter with high-throughput settings
  const fastifyAdapter = new FastifyAdapter({
    logger: false, // NestJS Logger is used for structured logging
    trustProxy: true,
  });

  const fastifyInstance = fastifyAdapter.getInstance();
  fastifyInstance.get("/health", async () => {
    return {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      service: "techstore-api",
    };
  });

  fastifyInstance.addContentTypeParser(
    "application/json",
    { parseAs: "buffer" },
    (req: any, body: any, done: any) => {
      req.rawBody = body;
      try {
        const json = body && body.length > 0 ? JSON.parse(body.toString("utf8")) : {};
        done(null, json);
      } catch (err) {
        done(err, undefined);
      }
    },
  );

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    fastifyAdapter,
  );

  // Global prefix for all API routes
  app.setGlobalPrefix("api/v1");

  // Register Fastify Helmet for OWASP recommended security headers
  await app.register(fastifyHelmet as any, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  });

  // Register Fastify Cookie for secure session and refresh tokens
  await app.register(fastifyCookie as any, {
    secret: process.env.COOKIE_SECRET || "fallback_dev_cookie_secret_minimum_32_bytes",
  });

  // Strict CORS configuration (never wildcard in production)
  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001")
    .split(",")
    .map((origin) => origin.trim());

  await app.register(fastifyCors as any, {
    origin: (origin: string, callback: (err: Error | null, allow: boolean) => void) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        logger.warn(`Blocked CORS request from origin: ${origin}`);
        callback(new Error("CORS policy violation"), false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
      "X-CSRF-Token",
    ],
  });

  // Global input validation & sanitization (strip unknown properties, prevent mass assignment)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // OpenAPI / Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle("TechStore REST API")
    .setDescription("Production-ready, ASVS Level 2 hardened e-commerce API")
    .setVersion("1.0.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter access token",
      },
      "access-token",
    )
    .addCookieAuth("refreshToken", {
      type: "apiKey",
      in: "cookie",
      description: "Rotating refresh token stored in httpOnly cookie",
    })
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, document);

  // Enable graceful shutdown hooks
  app.enableShutdownHooks();

  const port = parseInt(process.env.PORT || "4000", 10);
  await app.listen(port, "0.0.0.0");

  logger.log(`🚀 TechStore API is running on: http://localhost:${port}/api/v1`);
  logger.log(`📚 OpenAPI Documentation available at: http://localhost:${port}/docs`);
}

bootstrap();
