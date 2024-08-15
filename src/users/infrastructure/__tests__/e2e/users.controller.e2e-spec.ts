import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaClient } from '@prisma/client'
import { EnvConfigModule } from '@/shared/infrastructure/env-config/env-config.module'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UsersModule } from '../../users.module'
import supertest from 'supertest'
import {
  UserDataBuilder,
  UserDataBuilderWithId,
} from '@/users/domain/testing/helpers/user-data-builder'
import { UsersController } from '../../users.controller'
import { instanceToPlain } from 'class-transformer'
import { applyGlobalConfig } from '@/global-config'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { AuthService } from '@/auth/infrastructure/auth.service'

describe('UsersController e2e tests', () => {
  let module: TestingModule
  let app: INestApplication

  let repository: UserRepository.RepositoryInterface
  let hashProvider: HashProvider
  let authService: AuthService

  let accessToken: string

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
    hashProvider = app.get('HashProvider')
    authService = app.get(AuthService)
  })

  afterAll(() => {
    if (app) {
      app.close()
    }
  })

  beforeEach(async () => {
    const user = new UserEntity(UserDataBuilderWithId())
    accessToken = (await authService.generateJwt(user.id)).accessToken

    await prismaService.user.deleteMany()
  })

  it('should be defined', async () => {
    expect(repository).toBeDefined()
    expect(hashProvider).toBeDefined()
  })

  describe('search', () => {
    describe('GET /users/', () => {
      it('should return 403 status code when authorization header is missing', async () => {
        const queryParams = new URLSearchParams()
        queryParams.append('foo', 'bar')

        const res = await supertest(app.getHttpServer())
          .get(`/users?${queryParams.toString()}`)
          .expect(401)

        expect(res.body).toStrictEqual({
          message: 'Unauthorized',
          error: 'Unauthorized',
          statusCode: 401,
        })
      })

      it('should return 422 status code when query params is invalid', async () => {
        const queryParams = new URLSearchParams()
        queryParams.append('foo', 'bar')

        const res = await supertest(app.getHttpServer())
          .get(`/users?${queryParams.toString()}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(422)

        expect(res.body).toStrictEqual({
          message: ['property foo should not exist'],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return a list of users ordered by createdAt', async () => {
        const createdAt = new Date()

        const users: UserEntity[] = Array.from({ length: 3 }, (_, index) => {
          return new UserEntity({
            ...UserDataBuilderWithId(),
            createdAt: new Date(createdAt.getTime() + index),
            email: `a${index}@a.com`,
          })
        })

        await prismaService.user.createMany({
          data: users.map(user => user.toJSON()),
        })

        const queryParams = new URLSearchParams()
        queryParams.append('sort', 'createdAt')
        queryParams.append('sortDir', 'desc')
        queryParams.append('page', '1')
        queryParams.append('perPage', '15')

        const res = await supertest(app.getHttpServer())
          .get(`/users?${queryParams.toString()}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200)

        expect(res.body.data).toHaveLength(3)

        expect(res.body.data).toStrictEqual(
          users
            .reverse()
            .map(user =>
              instanceToPlain(UsersController.userToResponse(user.toJSON())),
            ),
        )

        expect(res.body.meta).toStrictEqual({
          currentPage: 1,
          perPage: 15,
          lastPage: 1,
          total: 3,
        })
      })

      it('should return a list of users ordered by createdAt', async () => {
        const createdAt = new Date()

        const arrange = ['test', 'a', 'TEST', 'b', 'TeSt']

        const users: UserEntity[] = arrange.map((name, index) => {
          return new UserEntity({
            ...UserDataBuilderWithId(),
            createdAt: new Date(createdAt.getTime() + index),
            name,
            email: `${name}@email.com`,
          })
        })

        await prismaService.user.createMany({
          data: users.map(user => user.toJSON()),
        })

        const queryParams = new URLSearchParams()
        queryParams.append('sort', 'name')
        queryParams.append('sortDir', 'asc')
        queryParams.append('page', '1')
        queryParams.append('perPage', '15')

        const res = await supertest(app.getHttpServer())
          .get(`/users?${queryParams.toString()}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200)

        expect(res.body.data).toHaveLength(arrange.length)

        expect(res.body.data).toStrictEqual([
          instanceToPlain(UsersController.userToResponse(users[1].toJSON())),
          instanceToPlain(UsersController.userToResponse(users[3].toJSON())),
          instanceToPlain(UsersController.userToResponse(users[0].toJSON())),
          instanceToPlain(UsersController.userToResponse(users[4].toJSON())),
          instanceToPlain(UsersController.userToResponse(users[2].toJSON())),
        ])

        expect(res.body.meta).toStrictEqual({
          currentPage: 1,
          perPage: 15,
          lastPage: 1,
          total: 5,
        })
      })
    })
  })

  describe('remove', () => {
    describe('DELETE /users/:id', () => {
      it('should return an error with 404 when user is not found', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await supertest(app.getHttpServer())
          .delete(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: entity.name })
          .expect(404, {
            statusCode: 404,
            error: 'NotFound',
            message: `User not found using ID ${entity.id}`,
          })
      })

      it('should remove user', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        await supertest(app.getHttpServer())
          .delete(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: entity.name })
          .expect(204)

        await expect(() => repository.findById(entity.id)).rejects.toThrow(
          `User not found using ID ${entity.id}`,
        )
      })
    })
  })

  describe('findOne', () => {
    describe('GET /users/:id', () => {
      it('should return an error with 404 when user is not found', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await supertest(app.getHttpServer())
          .get(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: entity.name })
          .expect(404, {
            statusCode: 404,
            error: 'NotFound',
            message: `User not found using ID ${entity.id}`,
          })
      })

      it('should return user', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .get(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: entity.name })
          .expect(200)

        const userSerializes = instanceToPlain(
          UsersController.userToResponse(entity.toJSON()),
        )

        expect(res.body.data).toStrictEqual(userSerializes)
      })
    })
  })

  describe('updateUser', () => {
    describe('PUT /users/:id', () => {
      it('should return an error with 422 when the request body name is missing', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .put(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({})
          .expect(422)

        expect(res.body).toStrictEqual({
          message: ['name should not be empty', 'name must be a string'],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should update an user name', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .put(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: 'new name' })
          .expect(200)

        const user = await repository.findById(entity.id)
        const userSerialized = instanceToPlain(
          UsersController.userToResponse(user.toJSON()),
        )

        expect(res.body.data).toStrictEqual(userSerialized)
      })

      it('should return an error with 404 when user is not found', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await supertest(app.getHttpServer())
          .put(`/users/${entity.id}`)
          .send({ name: entity.name })
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(404, {
            statusCode: 404,
            error: 'NotFound',
            message: `User not found using ID ${entity.id}`,
          })
      })
    })
  })

  describe('updatePassword', () => {
    describe('PATCH /users/:id', () => {
      it('should return an error with 422 when the request body is missing', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send()
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'oldPassword should not be empty',
            'oldPassword must be a string',
            'password should not be empty',
            'password must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body oldPassword is missing', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ password: 'new password' })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'oldPassword should not be empty',
            'oldPassword must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body password is missing', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())
        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ oldPassword: 'old password' })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'password should not be empty',
            'password must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 404 when user is not found', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ password: 'password', oldPassword: 'old_password' })
          .expect(404, {
            statusCode: 404,
            error: 'NotFound',
            message: `User not found using ID ${entity.id}`,
          })
      })

      it('should update password', async () => {
        const plainPassword = 'password'
        const hashPassword = await hashProvider.generateHash(plainPassword)

        const entity = new UserEntity(
          UserDataBuilderWithId({ password: hashPassword }),
        )

        await repository.insert(entity)

        await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ password: 'new_password', oldPassword: plainPassword })
          .expect(200)

        const user = await repository.findById(entity.id)
        const match = await hashProvider.compareHash(
          'new_password',
          user.password,
        )

        expect(match).toBeTruthy()
      })

      it('should return an error when password is invalid', async () => {
        const plainPassword = 'password'
        const hashPassword = await hashProvider.generateHash(plainPassword)

        const entity = new UserEntity(
          UserDataBuilderWithId({ password: hashPassword }),
        )

        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .patch(`/users/${entity.id}`)
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ password: 'new_password', oldPassword: 'invalid_password' })
          .expect(422)

        expect(res.body).toStrictEqual({
          error: 'Unprocessable Entity',
          message: 'Invalid password',
          statusCode: 422,
        })
      })
    })
  })

  describe('createUser', () => {
    describe('POST /users/signup', () => {
      it('should return an error with 422 when the request body is missing', async () => {
        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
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

      it('should return an error with 422 when the request body is missing name field', async () => {
        const { email, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name: undefined, email, password })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: ['name should not be empty', 'name must be a string'],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body is missing email field', async () => {
        const { name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name, email: undefined, password })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'email must be an email',
            'email should not be empty',
            'email must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body is missing password field', async () => {
        const { name, email } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ name, email, password: undefined })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'password should not be empty',
            'password must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body have iinvalid props', async () => {
        const { email, name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email, name, password, field: 'x' })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: ['property field should not exist'],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 409 when email already exists', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await repository.insert(entity)

        await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({
            name: entity.name,
            email: entity.email,
            password: entity.password,
          })
          .expect(409)
          .expect({
            statusCode: 409,
            error: 'Conflict',
            message: 'Email address already exists',
          })
      })

      it('should create a new user', async () => {
        const { email, name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signup')
          .set('Authorization', `Bearer ${accessToken}`)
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

  describe('signIn', () => {
    describe('POST /users/signin', () => {
      it('should return an error with 422 when the request body is missing', async () => {
        const res = await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({})
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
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

      it('should return an error with 422 when the request body is missing email field', async () => {
        const { name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email: undefined, password })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'email must be an email',
            'email should not be empty',
            'email must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body is missing password field', async () => {
        const { name, email } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email, password: undefined })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: [
            'password should not be empty',
            'password must be a string',
          ],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 422 when the request body have invalid props', async () => {
        const { email, name, password } = UserDataBuilder()

        const res = await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email, name, password })
          .expect(422)

        expect(res.body).toStrictEqual({
          message: ['property name should not exist'],
          error: 'Unprocessable Entity',
          statusCode: 422,
        })
      })

      it('should return an error with 404 user not found', async () => {
        const entity = new UserEntity(UserDataBuilderWithId())

        await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({
            email: entity.email,
            password: entity.password,
          })
          .expect(404)
          .expect({
            statusCode: 404,
            error: 'NotFound',
            message: `User not found using email ${entity.email}`,
          })
      })

      it('should return an error when password does not found', async () => {
        const plainPassword = 'password'
        const hashPassword = await hashProvider.generateHash(plainPassword)

        const entity = new UserEntity({
          ...UserDataBuilder(),
          password: hashPassword,
        })

        await repository.insert(entity)

        await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email: entity.email, password: 'wrong_password' })
          .expect(400, {
            error: 'Bad Request',
            message: 'Invalid credentials',
            statusCode: 400,
          })
      })

      it('should authenticate user', async () => {
        const plainPassword = 'password'
        const hashPassword = await hashProvider.generateHash(plainPassword)

        const entity = new UserEntity({
          ...UserDataBuilder(),
          password: hashPassword,
        })

        await repository.insert(entity)

        const res = await supertest(app.getHttpServer())
          .post('/users/signin')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ email: entity.email, password: plainPassword })
          .expect(200)

        expect(res.body.data).not.toBeDefined()
        expect(Object.keys(res.body)).toStrictEqual(['accessToken'])
        expect(res.body.accessToken).toBeDefined()
        expect(typeof res.body.accessToken).toEqual('string')
      })
    })
  })
})
