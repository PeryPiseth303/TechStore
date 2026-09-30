import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";

@ApiTags("System Health")
@Controller()
export class AppController {
  @Get("health")
  @ApiOperation({ summary: "System Health Check" })
  @ApiResponse({ status: 200, description: "System is healthy and accepting traffic" })
  getHealth() {
    return {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      service: "techstore-api",
      version: "1.0.0",
    };
  }
}
