"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var core_1 = require("@nestjs/core");
var platform_fastify_1 = require("@nestjs/platform-fastify");
var common_1 = require("@nestjs/common");
var swagger_1 = require("@nestjs/swagger");
var helmet_1 = require("@fastify/helmet");
var cookie_1 = require("@fastify/cookie");
var cors_1 = require("@fastify/cors");
var app_module_1 = require("./app.module");
function bootstrap() {
    return __awaiter(this, void 0, void 0, function () {
        var logger, fastifyAdapter, app, allowedOrigins, swaggerConfig, document, port;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    logger = new common_1.Logger("TechStoreBootstrap");
                    fastifyAdapter = new platform_fastify_1.FastifyAdapter({
                        logger: false, // NestJS Logger is used for structured logging
                        trustProxy: true,
                    });
                    return [4 /*yield*/, core_1.NestFactory.create(app_module_1.AppModule, fastifyAdapter)];
                case 1:
                    app = _a.sent();
                    // Global prefix for all API routes
                    app.setGlobalPrefix("api/v1");
                    // Register Fastify Helmet for OWASP recommended security headers
                    return [4 /*yield*/, app.register(helmet_1.default, {
                            contentSecurityPolicy: {
                                directives: {
                                    defaultSrc: ["'self'"],
                                    styleSrc: ["'self'", "'unsafe-inline'"],
                                    imgSrc: ["'self'", "data:", "https:"],
                                    scriptSrc: ["'self'"],
                                },
                            },
                            crossOriginEmbedderPolicy: false,
                        })];
                case 2:
                    // Register Fastify Helmet for OWASP recommended security headers
                    _a.sent();
                    // Register Fastify Cookie for secure session and refresh tokens
                    return [4 /*yield*/, app.register(cookie_1.default, {
                            secret: process.env.COOKIE_SECRET || "fallback_dev_cookie_secret_minimum_32_bytes",
                        })];
                case 3:
                    // Register Fastify Cookie for secure session and refresh tokens
                    _a.sent();
                    allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "http://localhost:3000,http://localhost:3001")
                        .split(",")
                        .map(function (origin) { return origin.trim(); });
                    return [4 /*yield*/, app.register(cors_1.default, {
                            origin: function (origin, callback) {
                                // Allow requests with no origin (like mobile apps, curl, server-to-server)
                                if (!origin || allowedOrigins.includes(origin)) {
                                    callback(null, true);
                                }
                                else {
                                    logger.warn("Blocked CORS request from origin: ".concat(origin));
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
                        })];
                case 4:
                    _a.sent();
                    // Global input validation & sanitization (strip unknown properties, prevent mass assignment)
                    app.useGlobalPipes(new common_1.ValidationPipe({
                        whitelist: true,
                        forbidNonWhitelisted: true,
                        transform: true,
                        transformOptions: {
                            enableImplicitConversion: true,
                        },
                    }));
                    swaggerConfig = new swagger_1.DocumentBuilder()
                        .setTitle("TechStore REST API")
                        .setDescription("Production-ready, ASVS Level 2 hardened e-commerce API")
                        .setVersion("1.0.0")
                        .addBearerAuth({
                        type: "http",
                        scheme: "bearer",
                        bearerFormat: "JWT",
                        description: "Enter access token",
                    }, "access-token")
                        .addCookieAuth("refreshToken", {
                        type: "apiKey",
                        in: "cookie",
                        description: "Rotating refresh token stored in httpOnly cookie",
                    })
                        .build();
                    document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
                    swagger_1.SwaggerModule.setup("docs", app, document);
                    // Enable graceful shutdown hooks
                    app.enableShutdownHooks();
                    port = parseInt(process.env.PORT || "4000", 10);
                    return [4 /*yield*/, app.listen(port, "0.0.0.0")];
                case 5:
                    _a.sent();
                    logger.log("\uD83D\uDE80 TechStore API is running on: http://localhost:".concat(port, "/api/v1"));
                    logger.log("\uD83D\uDCDA OpenAPI Documentation available at: http://localhost:".concat(port, "/docs"));
                    return [2 /*return*/];
            }
        });
    });
}
bootstrap();
