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
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { ConflictError } from '@/shared/domain/errors/conflict-error'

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

  describe('search', () => {
    it('should return default pagination result', async () => {
      const createdAt = new Date()

      const entities = Array.from({ length: 16 }, (_, index) => {
        return new UserEntity({
          ...UserDataBuilderWithId(),
          name: `user ${index}`,
          email: `user-${index}@email.com`,
          createdAt: new Date(createdAt.getTime() + index),
        })
      })

      await prismaService.user.createMany({
        data: entities.map(e => UserModelMapper.toPersistence(e)),
      })

      const result = await sut.search(new UserRepository.SearchParams({}))

      expect(result.currentPage).toBe(1)
      expect(result.perPage).toBe(15)
      expect(result.lastPage).toBe(2)
      expect(result.filter).toBe(null)
      expect(result.sort).toBe(null)
      expect(result.sortDir).toBe(null)
      expect(result.total).toBe(entities.length)
      expect(result.items).toHaveLength(15)
      expect(result.items[0]).toStrictEqual(entities[entities.length - 1])
    })

    it('should return with custom pagination and filter', async () => {
      const createdAt = new Date()

      const entities = ['a', 'b', 'c', 'd', 'TEST'].map((name, index) => {
        createdAt.setSeconds(createdAt.getSeconds() + 1)
        return new UserEntity({
          ...UserDataBuilderWithId({ name }),
        })
      })

      await prismaService.user.createMany({
        data: entities.map(e => UserModelMapper.toPersistence(e)),
      })

      const result = await sut.search(
        new UserRepository.SearchParams({
          filter: 'TEST',
          page: 1,
          perPage: 15,
          sort: 'name',
          sortDir: 'asc',
        }),
      )

      expect(result.currentPage).toBe(1)
      expect(result.perPage).toBe(15)
      expect(result.lastPage).toBe(1)
      expect(result.filter).toBe('TEST')
      expect(result.sort).toBe('name')
      expect(result.sortDir).toBe('asc')
      expect(result.total).toBe(1)
      expect(result.items).toHaveLength(1)
      expect(result.items[0]).toStrictEqual(entities[entities.length - 1])
    })
  })

  describe('update', () => {
    it('should throw error when try to update an entity that is not exists', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      expect(() => sut.update(userEntity)).rejects.toThrow(
        new NotFoundError(`User not found using ID ${userEntity.id}`),
      )
    })

    it('should update entity', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      await prismaClient.user.create({
        data: UserModelMapper.toPersistence(userEntity),
      })

      userEntity.updateName('foo')
      await sut.update(userEntity)

      const user = await sut.findById(userEntity.id)

      expect(userEntity.name).toBe(user.name)
    })
  })

  describe('delete', () => {
    it('should throw error when try to delete an entity that is not exists', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      expect(() => sut.deleteById(userEntity.id)).rejects.toThrow(
        new NotFoundError(`User not found using ID ${userEntity.id}`),
      )
    })

    it('should delete entity', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      await prismaClient.user.create({
        data: UserModelMapper.toPersistence(userEntity),
      })

      await sut.deleteById(userEntity.id)

      expect(() => sut.findById(userEntity.id)).rejects.toThrow(
        new NotFoundError(`User not found using ID ${userEntity.id}`),
      )
    })
  })

  describe('findByEmail', () => {
    it('should throw error when try to find user by email that is not exists', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      expect(() => sut.findByEmail(userEntity.email)).rejects.toThrow(
        new NotFoundError(`User not found using email ${userEntity.email}`),
      )
    })

    it('should find a user by email', async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })

      await prismaService.user.create({
        data: UserModelMapper.toPersistence(userEntity),
      })

      const result = await sut.findByEmail(userEntity.email)
      expect(result).toBeDefined()
      expect(result.toJSON()).toStrictEqual(userEntity.toJSON())
    })
  })

  describe('emailExists', () => {
    it('should throw error when try to find user by email that already exists', async () => {
      const userEntity = new UserEntity({
        ...UserDataBuilderWithId(),
        email: 'a@a.com',
      })

      await prismaService.user.create({
        data: UserModelMapper.toPersistence(userEntity),
      })

      await expect(() => sut.emailExists('a@a.com')).rejects.toThrow(
        new ConflictError(`Email address already exists`),
      )
    })

    it("shouldn't throw error when check user by email that is not exists", async () => {
      const userEntity = new UserEntity({ ...UserDataBuilderWithId() })
      await sut.emailExists(userEntity.email)
    })
  })
})
