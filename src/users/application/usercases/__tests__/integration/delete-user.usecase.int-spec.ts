import { v4 as uuid } from 'uuid'
import { PrismaClient } from '@prisma/client'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { ValidationError } from '@/shared/domain/errors/validation-error'
import { Test, TestingModule } from '@nestjs/testing'
import { SignUpUseCase } from '../../signup.usecase'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from '@/users/infrastructure/database/prisma/repositories/user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'
import { DeleteUserUseCase } from '../../delete-user.usecase'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserModelMapper } from '@/users/infrastructure/database/prisma/models/user-model.mapper'

describe('SignUpUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: DeleteUserUseCase.UseCase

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
          provide: SignUpUseCase.UseCase,
          inject: ['UserRepository'],
          useFactory: (userRepository, hashProvider) => {
            return new DeleteUserUseCase.UseCase(userRepository)
          },
        },
      ],
    }).compile()

    sut = module.get(SignUpUseCase.UseCase)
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
    const input = { id: UserDataBuilder().id } as DeleteUserUseCase.Input
    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(`User not found using ID ${input.id}`),
    )
  })

  it('should delete a user', async () => {
    const user = new UserEntity(UserDataBuilder() as UserProps)
    const input = { id: user.id } as DeleteUserUseCase.Input

    await prismaService.user.create({
      data: UserModelMapper.toPersistence(user),
    })

    await sut.execute(input)

    const userFound = await prismaService.user.findUnique({
      where: { id: input.id },
    })

    expect(userFound).toBeNull()
  })
})
