import { de } from '@faker-js/faker'
import { UserEntity, UserProps } from '../../user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { EntityValidationError } from '@/shared/domain/errors/validation-error'

describe('UserEntity integration tests', () => {
  describe('Constrcutor method', () => {
    it('should throw error when create a user entity with invalid name', () => {
      let props: UserProps = { ...UserDataBuilder(), name: null }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), name: '' }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), name: 1 as any }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), name: 'a'.repeat(256) }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)
    })

    it('should throw error when create a user entity with invalid email', () => {
      let props: UserProps = { ...UserDataBuilder(), email: null }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), email: '' }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), email: 1 as any }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), email: 'a'.repeat(256) }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), email: 'aaa' }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)
    })

    it('should throw error when create a user entity with invalid password', () => {
      let props: UserProps = { ...UserDataBuilder(), password: null }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), password: '' }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), password: 1 as any }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)

      props = { ...UserDataBuilder(), password: 'a'.repeat(101) }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)
    })

    it('should throw error when create a user entity with invalid date', () => {
      const props: UserProps = { ...UserDataBuilder(), createdAt: '123' as any }
      expect(() => new UserEntity(props)).toThrow(EntityValidationError)
    })

    it('should create a user entity with valid data', () => {
      const props: UserProps = { ...UserDataBuilder() }
      expect(() => new UserEntity(props)).not.toThrow(EntityValidationError)
    })
  })
})
