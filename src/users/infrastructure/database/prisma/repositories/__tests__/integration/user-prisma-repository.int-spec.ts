import { v4 as uuid } from 'uuid'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import {
  UserDataBuilder,
  UserDataBuilderWithId,
} from '@/users/domain/testing/helpers/user-data-builder'
import { PrismaClient, User } from '@prisma/client'
import { ValidationError } from '@/shared/domain/errors/validation-error'
import { Test, TestingModule } from '@nestjs/testing'
import { UserPrismaRepository } from '../../user-prisma.repository'
import { DatabaseModule } from '@/shared/infrastructure/database/database.module'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UserModelMapper } from '../../../models/user-model.mapper'

describe('UserPrismaRepository integration tests', () => {
  const prismaClient = new PrismaClient()

  let prismaService: PrismaService
  let module: TestingModule
  let sut: UserPrismaRepository

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [DatabaseModule.forTestPrisma(prismaClient)],
      providers: [],
    }).compile()

    prismaService = module.get(PrismaService)
    sut = new UserPrismaRepository(prismaService)
  })

  beforeEach(async () => {
    if (prismaService) {
      await prismaService.user.deleteMany()
    }
  })

  afterAll(async () => {
    if (module) {
      await module.close()
    }
  })

  it('should be defined', () => {
    expect(sut).toBeDefined()
    expect(prismaService).toBeDefined()
  })

  describe('findById', () => {
    it('should throw error when entity is not found', async () => {
      const { id } = new UserEntity({ ...UserDataBuilderWithId() })

      expect(() => sut.findById(id)).rejects.toThrow(
        new NotFoundError(`User not found using ID ${id}`),
      )
    })

    it('should return entity by id', async () => {
      const entity = new UserEntity({ ...UserDataBuilderWithId() })

      const user = await prismaService.user.create({
        data: UserModelMapper.toPersistence(entity),
      })

      const result = await sut.findById(user.id)
      expect(result).toStrictEqual(entity)
    })
  })

  describe('insert', () => {
    it('should insert a new entity ', async () => {
      const entity = new UserEntity({ ...UserDataBuilderWithId() })
      await sut.insert(entity)

      const total = await prismaService.user.count()
      expect(total).toBe(1)
    })
  })

  describe('findAll', () => {
    it('should return list of entitities', async () => {
      const entity = new UserEntity({ ...UserDataBuilderWithId() })
      await sut.insert(entity)

      const users = await sut.findAll()
      expect(users).toHaveLength(1)
      expect(users).toStrictEqual([entity])
    })
  })
})
