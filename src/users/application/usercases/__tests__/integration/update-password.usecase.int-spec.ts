import { PrismaClient } from '@prisma/client'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import { UserDataBuilderWithId } from '@/users/domain/testing/helpers/user-data-builder'
import { Test, TestingModule } from '@nestjs/testing'
import { HashProvider } from '@/shared/application/providers/hash-provider'

import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from '@/users/infrastructure/database/prisma/repositories/user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserModelMapper } from '@/users/infrastructure/database/prisma/models/user-model.mapper'
import { UpdatePasswordUseCase } from '../../update-password.usecase'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'
import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'

describe('UpdatePasswordUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let hashProvider: HashProvider
  let sut: UpdatePasswordUseCase.UseCase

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
          provide: UpdatePasswordUseCase.UseCase,
          inject: ['UserRepository', 'HashProvider'],
          useFactory: (userRepository, hashProvider) => {
            return new UpdatePasswordUseCase.UseCase(
              userRepository,
              hashProvider,
            )
          },
        },
      ],
    }).compile()

    sut = module.get(UpdatePasswordUseCase.UseCase)
    hashProvider = module.get('HashProvider')
  })

  afterAll(async () => {
    await prismaService.$disconnect()
    module.close()
  })

  beforeEach(async () => {
    await prismaService.user.deleteMany()
  })

  it('should be defined', () => {
    expect(sut).toBeDefined()
    expect(hashProvider).toBeDefined()
  })

  it('should throw error when user not found ', async () => {
    const props = UserDataBuilderWithId()

    const input = {
      id: props.id,
      oldPassword: 'old-password',
      password: 'new-password',
    } as UpdatePasswordUseCase.Input

    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(`User not found using ID ${props.id}`),
    )
  })

  it("should throw error when password does'not match ", async () => {
    const hashPassword = await hashProvider.generateHash('old-password')

    const user = new UserEntity({
      ...UserDataBuilderWithId(),
      password: hashPassword,
    })

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const input = {
      id: user.id,
      oldPassword: 'invalid-password',
      password: 'new-password',
    } as UpdatePasswordUseCase.Input

    await expect(sut.execute(input)).rejects.toThrow(new InvalidPasswordError())
  })

  it('should update user password a user by id', async () => {
    const hashPassword = await hashProvider.generateHash('old-password')

    const user = new UserEntity({
      ...UserDataBuilderWithId(),
      password: hashPassword,
    })

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const input = {
      id: user.id,
      oldPassword: 'old-password',
      password: 'new-password',
    } as UpdatePasswordUseCase.Input

    const output = await sut.execute(input)
    const compare = await hashProvider.compareHash(
      input.password,
      output.password,
    )

    expect(output).toBeDefined()
    expect(compare).toBeTruthy()
  })
})
