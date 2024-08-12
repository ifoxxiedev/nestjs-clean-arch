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

describe('SignUpUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: SignUpUseCase.UseCase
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
          provide: SignUpUseCase.UseCase,
          inject: ['UserRepository', 'HashProvider'],
          useFactory: (userRepository, hashProvider) => {
            return new SignUpUseCase.UseCase(userRepository, hashProvider)
          },
        },
      ],
    }).compile()

    hashProvider = module.get('HashProvider')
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
    expect(hashProvider).toBeDefined()
    expect(sut).toBeDefined()
  })

  it('should throw a validation error if input data is not provided', async () => {
    const input = {} as SignUpUseCase.Input
    await expect(sut.execute(input)).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )
  })

  it('should signup user', async () => {
    const data = UserDataBuilder()
    const input = {
      name: data.name,
      email: data.email,
      password: data.password,
    } as SignUpUseCase.Input

    const output = await sut.execute(input)

    expect(output.id).toBeDefined()
    expect(output.createdAt).toBeInstanceOf(Date)
  })
})
