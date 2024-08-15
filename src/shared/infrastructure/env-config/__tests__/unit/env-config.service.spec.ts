import { Test, TestingModule } from '@nestjs/testing'
import { EnvConfigService } from '../../env-config.service'
import { ConfigService } from '@nestjs/config'
import { EnvConfigModule } from '../../env-config.module'

describe('EnvConfigService unit tests', () => {
  // System Under Test (SUT)
  let service: EnvConfigService
  let configService: ConfigService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnvConfigModule.forRoot()],
      providers: [EnvConfigService],
    }).compile()

    configService = module.get<ConfigService>(ConfigService)
    service = module.get<EnvConfigService>(EnvConfigService)
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
    expect(configService).toBeDefined()
  })

  it('should return application port', () => {
    const expectedPort = 3000
    expect(service.getAppPort()).toBe(expectedPort)
  })

  it('should return application env', () => {
    const expectedEnv = 'test'
    expect(service.getNodeEnv()).toBe(expectedEnv)
  })

  it('should return jwt secrets', () => {
    const expectedEnv = 'mysecret'
    expect(service.getJwtSecret()).toBe(expectedEnv)
  })

  it('should return jwt expires in seconds', () => {
    const expectedEnv = 86400
    expect(service.getJwtExpiresInSeconds()).toBe(expectedEnv)
  })
})
