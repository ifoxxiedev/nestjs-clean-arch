import { Controller, Get, INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { ConflictErrorFilter } from '../../conflict-error.filter'
import { ConflictError } from '@/shared/domain/errors/conflict-error'
import supertest from 'supertest'
import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'
import { InvalidPasswordErrorFilter } from '../../invalid-password-error.filter'

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new InvalidPasswordError()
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
    app.useGlobalFilters(new InvalidPasswordErrorFilter())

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
    supertest(app.getHttpServer()).get('/stub').expect(422, {
      error: 'Unprocessable Entity',
      message: 'Invalid password',
      statusCode: 422,
    })
  })
})
