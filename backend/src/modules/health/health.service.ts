import { Injectable } from "@nestjs/common";
import { SERVICE_NAME } from "../../common/constants";
import { HealthResponseDto } from "./dto/health-response.dto";

@Injectable()
export class HealthService {
  getHealth(): HealthResponseDto {
    return { ok: true, service: SERVICE_NAME };
  }
}
