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
})
