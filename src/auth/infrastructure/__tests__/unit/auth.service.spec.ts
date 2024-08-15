import { Test, TestingModule } from '@nestjs/testing'
import { AuthService } from '../../auth.service'
import { JwtModule, JwtService } from '@nestjs/jwt'
import { EnvConfigService } from '@/shared/infrastructure/env-config/env-config.service'
import { EnvConfigModule } from '@/shared/infrastructure/env-config/env-config.module'
import { ConfigService } from '@nestjs/config'

describe('AuthService unit tests', () => {
  let module: TestingModule
  let sut: AuthService

  beforeAll(async () => {
    module = await Test.createTestingModule({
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
    }).compile()

    sut = module.get<AuthService>(AuthService)
  })

  beforeEach(async () => {})

  it('should be defined', () => {
    expect(sut).toBeDefined()
  })

  it('should return a jwt', async () => {
    const result = await sut.generateJwt('fakeId')
    expect(result).toHaveProperty('accessToken')
  })

  it('should verify a jwt', async () => {
    const result = await sut.generateJwt('fakeId')
    const output = await sut.verify(result.accessToken)

    expect(output).not.toBeNull()

    await expect(() => sut.verify('fake')).rejects.toThrow()
  })
})
