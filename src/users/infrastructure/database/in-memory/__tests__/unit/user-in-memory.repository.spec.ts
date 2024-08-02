import { UserEntity } from '@/users/domain/entities/user.entity'
import { InMemoryUserRepository } from '../../user-in-memory.repository'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { ConflictError } from '@/shared/domain/errors/conflict-error'

describe('UserInMemory unit tests', () => {
  let sut: InMemoryUserRepository

  beforeEach(() => {
    sut = new InMemoryUserRepository()
  })

  describe('findByEmail', () => {
    it('should throw error when not found - find by email', () => {
      const userEntity = new UserEntity(UserDataBuilder())
      expect(() => sut.findByEmail(userEntity.email)).rejects.toThrow(
        new NotFoundError(`Entity not found using email ${userEntity.email}`),
      )
    })

    it('should find user by email - find by email', async () => {
      const userEntity = new UserEntity(UserDataBuilder())
      sut.items.push(userEntity)

      const user = await sut.findByEmail(userEntity.email)
      expect(user).toStrictEqual(userEntity)
    })
  })

  describe('emailExists', () => {
    it('should throw error when user already exists with email - emailExists', () => {
      const userEntity = new UserEntity(UserDataBuilder())
      sut.items.push(userEntity)

      expect(() => sut.emailExists(userEntity.email)).rejects.toThrow(
        new ConflictError('Email address already in use'),
      )
    })

    it('should not throw error when email not found', async () => {
      expect.assertions(0)
      const userEntity = new UserEntity(UserDataBuilder())
      sut.emailExists(userEntity.email)
    })
  })

  describe('applyFilter', () => {
    it('should not filter items with filter object is null', async () => {
      const userEntity = new UserEntity(UserDataBuilder())
      sut.items.push(userEntity)

      const spyFilter = jest.spyOn(sut.items, 'filter')

      const result = await sut['applyFilter'](sut.items, null)
      expect(result).toStrictEqual(sut.items)
      expect(spyFilter).not.toHaveBeenCalled()
    })

    it('should filter items with filter object is not null', async () => {
      sut.items = [
        new UserEntity({ ...UserDataBuilder(), name: 'b' }),
        new UserEntity({ ...UserDataBuilder(), name: 'a' }),
        new UserEntity({ ...UserDataBuilder(), name: 'foo' }),
        new UserEntity({ ...UserDataBuilder(), name: 'd' }),
        new UserEntity({ ...UserDataBuilder(), name: 'e' }),
        new UserEntity({ ...UserDataBuilder(), name: 'f' }),
      ]

      const spyFilter = jest.spyOn(sut.items, 'filter')

      const result = await sut['applyFilter'](sut.items, 'foo')
      expect(result[0]).toStrictEqual(sut.items[2])
      expect(spyFilter).toHaveBeenCalled()
    })

    it('should filter items with filter in UpperCase', async () => {
      sut.items = [
        new UserEntity({ ...UserDataBuilder(), name: 'b' }),
        new UserEntity({ ...UserDataBuilder(), name: 'a' }),
        new UserEntity({ ...UserDataBuilder(), name: 'foo' }),
        new UserEntity({ ...UserDataBuilder(), name: 'd' }),
        new UserEntity({ ...UserDataBuilder(), name: 'e' }),
        new UserEntity({ ...UserDataBuilder(), name: 'f' }),
      ]

      const spyFilter = jest.spyOn(sut.items, 'filter')

      const result = await sut['applyFilter'](sut.items, 'FOO')
      expect(result[0]).toStrictEqual(sut.items[2])
      expect(spyFilter).toHaveBeenCalled()
    })
  })

  describe('applySort', () => {
    it('should sort by createdAt when sort is null', async () => {
      const createdAt = new Date()
      sut.items = Array(6).map(
        (_, index) =>
          new UserEntity(
            UserDataBuilder({
              createdAt: new Date(createdAt.getTime() + index),
            }),
          ),
      )

      const result = await sut['applySort'](sut.items, null, null)
      expect(result).not.toStrictEqual(sut.items)
      expect(result[0]).toStrictEqual(sut.items[sut.items.length - 1])
    })

    it('should sort by name when sort is not null', async () => {
      sut.items = [
        new UserEntity({ ...UserDataBuilder(), name: 'b' }),
        new UserEntity({ ...UserDataBuilder(), name: 'a' }),
        new UserEntity({ ...UserDataBuilder(), name: 'foo' }),
        new UserEntity({ ...UserDataBuilder(), name: 'd' }),
        new UserEntity({ ...UserDataBuilder(), name: 'e' }),
        new UserEntity({ ...UserDataBuilder(), name: 'f' }),
      ]

      let result = await sut['applySort'](sut.items, 'name', 'asc')
      expect(result).not.toStrictEqual(sut.items)
      expect(result[0]).toStrictEqual(sut.items[1])

      sut.items = [
        new UserEntity({ ...UserDataBuilder(), name: 'b' }),
        new UserEntity({ ...UserDataBuilder(), name: 'a' }),
        new UserEntity({ ...UserDataBuilder(), name: 'foo' }),
        new UserEntity({ ...UserDataBuilder(), name: 'd' }),
        new UserEntity({ ...UserDataBuilder(), name: 'e' }),
        new UserEntity({ ...UserDataBuilder(), name: 'f' }),
      ]

      result = await sut['applySort'](sut.items, 'name', 'desc')
      expect(result).not.toStrictEqual(sut.items)
      expect(result[0]).toStrictEqual(sut.items[2])
    })
  })
})
