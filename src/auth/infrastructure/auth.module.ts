import { EnvConfigModule } from '@/shared/infrastructure/env-config/env-config.module'
import { EnvConfigService } from '@/shared/infrastructure/env-config/env-config.service'
import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthService } from './auth.service'

@Module({
  imports: [
    EnvConfigModule,
    JwtModule.registerAsync({
      imports: [EnvConfigModule],
      inject: [EnvConfigService],
      async useFactory(envConfigService: EnvConfigService) {
        return {
          global: true,
          secret: envConfigService.getJwtSecret(),
          signOptions: {
            algorithm: 'HS256',
            expiresIn: envConfigService.getJwtExpiresInSeconds(),
          },
        }
      },
    }),
  ],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
