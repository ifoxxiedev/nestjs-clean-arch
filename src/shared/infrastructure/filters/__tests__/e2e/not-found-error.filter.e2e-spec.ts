import { Controller, Get, INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { ConflictErrorFilter } from '../../conflict-error.filter'
import { ConflictError } from '@/shared/domain/errors/conflict-error'
import supertest from 'supertest'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { NotFoundErrorFilter } from '../../not-found-error.filter'

@Controller('stub')
class StubController {
  @Get()
  index() {
    throw new NotFoundError('Not Found error message')
  }
}

describe('NotFoundErrorFilter e2e tests', () => {
  let app: INestApplication
  let module: TestingModule

  beforeAll(async () => {
    module = await Test.createTestingModule({
      controllers: [StubController],
    }).compile()
    app = module.createNestApplication()
    app.useGlobalFilters(new NotFoundErrorFilter())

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

  it('should convert NotFoundError to response', async () => {
    supertest(app.getHttpServer()).get('/stub').expect(404, {
      statusCode: 404,
      error: 'NotFound',
      message: 'Not Found error message',
    })
  })
})
