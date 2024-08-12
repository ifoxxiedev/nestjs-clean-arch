import { PrismaClient } from '@prisma/client'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import {
  UserDataBuilder,
  UserDataBuilderWithId,
} from '@/users/domain/testing/helpers/user-data-builder'
import { Test, TestingModule } from '@nestjs/testing'

import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from '@/users/infrastructure/database/prisma/repositories/user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserModelMapper } from '@/users/infrastructure/database/prisma/models/user-model.mapper'
import { UpdateUserUseCase } from '../../update-user.usecase'

describe('UpdateUserUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: UpdateUserUseCase.UseCase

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
          provide: 'UserRepository',
          inject: ['PrismaService'],
          useFactory: (prismaService: PrismaService) => {
            return new UserPrismaRepository(prismaService)
          },
        },
        {
          provide: UpdateUserUseCase.UseCase,
          inject: ['UserRepository'],
          useFactory: (userRepository, hashProvider) => {
            return new UpdateUserUseCase.UseCase(userRepository)
          },
        },
      ],
    }).compile()

    sut = module.get(UpdateUserUseCase.UseCase)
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
  })

  it('should throw error when entity is not found', async () => {
    const props = UserDataBuilderWithId()
    const input = { id: props.id, name: props.name } as UpdateUserUseCase.Input

    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(`User not found using ID ${input.id}`),
    )
  })

  it('should update a user by id', async () => {
    const user = new UserEntity(UserDataBuilderWithId() as UserProps)
    const input = { id: user.id, name: 'new-name' } as UpdateUserUseCase.Input

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const output = await sut.execute(input)

    expect(output).toStrictEqual({
      ...user.toJSON(),
      name: 'new-name',
    })
  })
})
