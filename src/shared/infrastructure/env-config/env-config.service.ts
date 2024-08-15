import { Injectable } from '@nestjs/common'
import { EnvConfig } from './env-config.interface'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class EnvConfigService implements EnvConfig {
  constructor(private readonly configService: ConfigService) {}
  getAppPort(): number {
    return Number(this.configService.get<number>('PORT'))
  }
  getNodeEnv(): string {
    return String(this.configService.get('NODE_ENV')).trim()
  }

  getDatabaseUrl(): string {
    return String(this.configService.get('DATABASE_URL')).trim()
  }

  getJwtSecret(): string {
    return String(this.configService.get('JWT_SECRET')).trim()
  }

  getJwtExpiresInSeconds(): number {
    return Number(this.configService.get('JWT_EXPIRES_IN'))
  }
}
