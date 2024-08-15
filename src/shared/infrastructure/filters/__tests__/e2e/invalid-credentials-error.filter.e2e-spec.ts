import supertest from 'supertest'
import { Controller, Get, INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { InvalidCredentialsError } from '@/shared/application/errors/invalid-credentials.error'
import { InvalidCredentialsErrorFilter } from '../../invalid-credentials-error.filter'

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new InvalidCredentialsError()
  }
}

describe('invalidPasswordFilter e2e tests', () => {
  let app: INestApplication
  let module: TestingModule

  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [StubController],
    }).compile()
    app = module.createNestApplication()
    app.useGlobalFilters(new InvalidCredentialsErrorFilter())

    await app.init()
  })

  afterAll(async () => {
    if (app) {
      await app.close()
    }
  })

  it('should be defined', () => {
    expect(app).toBeDefined()
  })

  it('should convert InvalidPassword to response', async () => {
    supertest(app.getHttpServer()).get('/stub').expect(400, {
      error: 'Bad Request',
      message: 'Invalid credentials',
      statusCode: 400,
    })
  })
})
