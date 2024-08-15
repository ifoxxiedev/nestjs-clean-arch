import { EnvConfigService } from '@/shared/infrastructure/env-config/env-config.service'
import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

type GenerateJwtProps = {
  accessToken: string
}

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  async generateJwt(userId: string): Promise<GenerateJwtProps> {
    const accessToken = await this.jwtService.sign({ id: userId })

    return {
      accessToken,
    }
  }

  async verify(token: string) {
    return await this.jwtService.verifyAsync(token, {
      secret: this.envConfigService.getJwtSecret(),
    })
  }
}
