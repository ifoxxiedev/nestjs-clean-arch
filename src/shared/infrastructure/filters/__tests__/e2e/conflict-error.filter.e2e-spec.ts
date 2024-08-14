import { Controller, Get, INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { ConflictErrorFilter } from '../../conflict-error.filter'
import { ConflictError } from '@/shared/domain/errors/conflict-error'
import supertest from 'supertest'

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new ConflictError('Conflict error message')
  }
}

describe('ConflictErrorFilter e2e tests', () => {
  let app: INestApplication
  let module: TestingModule

  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [StubController],
    }).compile()
    app = module.createNestApplication()
    app.useGlobalFilters(new ConflictErrorFilter())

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

  it('should convert ConflictError to response', async () => {
    supertest(app.getHttpServer()).get('/stub').expect(409, {
      statusCode: 409,
      error: 'Conflict',
      message: 'Conflict error message',
    })
  })
})
