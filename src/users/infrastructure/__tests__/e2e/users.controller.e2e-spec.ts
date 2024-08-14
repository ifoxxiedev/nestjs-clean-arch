import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaClient } from '@prisma/client'
import { EnvConfigModule } from '@/shared/infrastructure/env-config/env-config.module'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { SignUpDto } from '../../dtos/sign-up.dto'
import { UsersModule } from '../../users.module'
import supertest from 'supertest'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UsersController } from '../../users.controller'
import { instanceToPlain } from 'class-transformer'
import { applyGlobalConfig } from '@/global-config'

describe('UsersController e2e tests', () => {
  let module: TestingModule
  let app: INestApplication

  let repository: UserRepository.RepositoryInterface
  let signUpDto: SignUpDto

  const prismaService = new PrismaClient()

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        EnvConfigModule,
        DatabaseModule.forTestPrisma(prismaService),
        UsersModule,
      ],
      controllers: [],
      providers: [],
    }).compile()

    app = module.createNestApplication()
    applyGlobalConfig(app)
    await app.init()

    repository = app.get('UserRepository')
  })

  afterAll(() => {
    if (app) {
      app.close()
    }
  })

  beforeEach(async () => {
    await prismaService.user.deleteMany()
  })

  it('should be defined', async () => {
    expect(repository).toBeDefined()
  })

  describe('createUser', () => {
    describe('POST /users/signup', () => {
      it('should return an error with 422 when the request body is missing', async () => {
        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .send({})
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'name should not be empty',
            'name must be a string',
            'email must be an email',
            'email should not be empty',
            'email must be a string',
            'password should not be empty',
            'password must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should create a new user', async () => {
        const { email, name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .send({ name, email, password })
          .expect(201)

        expect(res.body.data.password).not.toBeDefined()
        expect(res.body.data.id).toBeDefined()
        expect(res.body.data.name).toBeDefined()
        expect(res.body.data.email).toBeDefined()

        const user = await repository.findById(res.body.data.id)
        const userSerializes = instanceToPlain(
          UsersController.userToResponse(user.toJSON()),
        )

        expect(res.body.data).toStrictEqual(userSerializes)
      })
    })
  })
})
