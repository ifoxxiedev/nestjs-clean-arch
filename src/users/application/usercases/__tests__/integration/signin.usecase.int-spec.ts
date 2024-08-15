import { PrismaClient } from '@prisma/client'
import {
  UserDataBuilder,
  UserDataBuilderWithId,
} from '@/users/domain/testing/helpers/user-data-builder'
import { Test, TestingModule } from '@nestjs/testing'

import { HashProvider } from '@/shared/application/providers/hash-provider'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from '@/users/infrastructure/database/prisma/repositories/user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'
import { SignInUseCase } from '../../signin.usecase'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserModelMapper } from '@/users/infrastructure/database/prisma/models/user-model.mapper'
import { InvalidCredentialsError } from '@/shared/application/errors/invalid-credentials.error'

describe('SignInUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: SignInUseCase.UseCase
  let hashProvider: HashProvider

  beforeAll(async () => {
    prismaService = new PrismaClient()
    await prismaService.$connect()

    module = await Test.createTestingModule({
      imports: [DatabaseModule.forTestPrisma(prismaService)],
      providers: [
        {
          provide: 'PrismaService',
          useClass: PrismaService,
        },
        {
          provide: 'HashProvider',
          useClass: BcryptjsHashProvider,
        },
        {
          provide: 'UserRepository',
          inject: ['PrismaService'],
          useFactory: (prismaService: PrismaService) => {
            return new UserPrismaRepository(prismaService)
          },
        },
        {
          provide: SignInUseCase.UseCase,
          inject: ['UserRepository', 'HashProvider'],
          useFactory: (userRepository, hashProvider) => {
            return new SignInUseCase.UseCase(userRepository, hashProvider)
          },
        },
      ],
    }).compile()

    hashProvider = module.get('HashProvider')
    sut = module.get(SignInUseCase.UseCase)
  })

  afterAll(async () => {
    await prismaService.$disconnect()
    module.close()
  })

  beforeEach(async () => {
    await prismaService.user.deleteMany()
  })

  it('should be defined', () => {
    expect(hashProvider).toBeDefined()
    expect(sut).toBeDefined()
  })

  it('should throw error when user not found ', async () => {
    const props = UserDataBuilderWithId()

    const input = {
      id: props.id,
      email: props.email,
      password: props.password,
    } as SignInUseCase.Input

    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(`User not found using email ${props.email}`),
    )
  })

  it("should throw error when password does'not match ", async () => {
    const hashPassword = await hashProvider.generateHash('password')

    const user = new UserEntity({
      ...UserDataBuilderWithId(),
      password: hashPassword,
    })

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const input = {
      id: user.id,
      email: user.email,
      password: 'invalid password',
    } as SignInUseCase.Input

    await expect(sut.execute(input)).rejects.toThrow(
      new InvalidCredentialsError(),
    )
  })

  it('should sign in a user', async () => {
    const hashPassword = await hashProvider.generateHash('password')

    const user = new UserEntity({
      ...UserDataBuilderWithId(),
      password: hashPassword,
    })

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const input = {
      id: user.id,
      email: user.email,
      password: 'password',
    } as SignInUseCase.Input

    const output = await sut.execute(input)
    const compare = await hashProvider.compareHash(
      input.password,
      output.password,
    )

    expect(output).toBeDefined()
    expect(output).toStrictEqual(user.toJSON())
    expect(compare).toBeTruthy()
  })
})
