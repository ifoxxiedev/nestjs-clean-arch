import { PrismaClient } from '@prisma/client'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { Test, TestingModule } from '@nestjs/testing'
import { SignUpUseCase } from '../../signup.usecase'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from '@/users/infrastructure/database/prisma/repositories/user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserModelMapper } from '@/users/infrastructure/database/prisma/models/user-model.mapper'
import { GetUserUseCase } from '../../get-user.usecase'

describe('GetUserUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: GetUserUseCase.UseCase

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
          provide: GetUserUseCase.UseCase,
          inject: ['UserRepository'],
          useFactory: (userRepository, hashProvider) => {
            return new GetUserUseCase.UseCase(userRepository)
          },
        },
      ],
    }).compile()

    sut = module.get(GetUserUseCase.UseCase)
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

  it('should throw  error when entity is not found', async () => {
    const input = { id: UserDataBuilder().id } as GetUserUseCase.Input
    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(`User not found using ID ${input.id}`),
    )
  })

  it('should get a user by id', async () => {
    const user = new UserEntity(UserDataBuilder() as UserProps)
    const input = { id: user.id } as GetUserUseCase.Input

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    const output = await sut.execute(input)

    expect(output).toStrictEqual(user.toJSON())
  })
})
