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
import { ListUsersUseCase } from '../../list-users.usecase'

describe('ListUsersUseCase integration tests', () => {
  let module: TestingModule
  let prismaService: PrismaClient
  let sut: ListUsersUseCase.UseCase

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
            return new ListUsersUseCase.UseCase(userRepository)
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

  it('should return a default users', async () => {
    const input = {} as ListUsersUseCase.Input

    const users = Array.from({ length: 16 }).map((_, i) => {
      return UserModelMapper.toPersistence(
        new UserEntity(
          UserDataBuilder({
            name: `test${i}`,
            email: `test${i}@email.com`,
          }) as UserProps,
        ),
      )
    })

    await prismaService.user.createMany({
      data: users,
    })

    const result = await sut.execute(input)

    expect(result.currentPage).toEqual(1)
    expect(result.lastPage).toEqual(2)
    expect(result.perPage).toEqual(15)
    expect(result.total).toEqual(16)
    expect(result.items).toHaveLength(15)
  })

  it('should return users with filter options', async () => {
    const input = {
      filter: 'test',
      page: 1,
      perPage: 15,
      sort: 'name',
      sortDir: 'desc',
    } as ListUsersUseCase.Input

    const users = ['a', 'b', 'c', 'test', 'TEST', 'Test', 'tEsT'].map(
      (name, i) => {
        return UserModelMapper.toPersistence(
          new UserEntity(
            UserDataBuilder({
              name: name,
              email: `${name}@email.com`,
            }) as UserProps,
          ),
        )
      },
    )

    await prismaService.user.createMany({
      data: users,
    })

    const result = await sut.execute(input)

    expect(result.currentPage).toEqual(1)
    expect(result.lastPage).toEqual(1)
    expect(result.perPage).toEqual(15)
    expect(result.total).toEqual(4)
    expect(result.items).toHaveLength(4)
  })
})
