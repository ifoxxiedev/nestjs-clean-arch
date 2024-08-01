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
      expect.assertions(1)
      const props: UserProps = { ...UserDataBuilder() }
      expect(() => new UserEntity(props)).not.toThrow(EntityValidationError)
    })
  })

  describe('Update user name method', () => {
    it('should throw error when update a user entity with invalid name', () => {
      const props: UserProps = { ...UserDataBuilder() }
      const user = new UserEntity(props)

      expect(() => user.updateName(null)).toThrow(EntityValidationError)
      expect(() => user.updateName('')).toThrow(EntityValidationError)
      expect(() => user.updateName(1 as any)).toThrow(EntityValidationError)

      expect(() => user.updateName('a'.repeat(256))).toThrow(
        EntityValidationError,
      )
    })

    it('should update a user entity with valid name', () => {
      const props: UserProps = { ...UserDataBuilder() }
      const user = new UserEntity(props)

      expect(() => user.updateName('newName')).not.toThrow(
        EntityValidationError,
      )
    })
  })

  describe('Update user password method', () => {
    it('should throw error when update a user entity with invalid password', () => {
      expect.assertions(4)
      const props: UserProps = { ...UserDataBuilder() }
      const user = new UserEntity(props)

      expect(() => user.updatePassword(null)).toThrow(EntityValidationError)
      expect(() => user.updatePassword('')).toThrow(EntityValidationError)
      expect(() => user.updatePassword(1 as any)).toThrow(EntityValidationError)
      expect(() => user.updatePassword('a'.repeat(101))).toThrow(
        EntityValidationError,
      )
    })

    it('should update a user entity with valid password', () => {
      const props: UserProps = { ...UserDataBuilder() }
      const user = new UserEntity(props)

      expect(() => user.updatePassword('newPassword')).not.toThrow(
        EntityValidationError,
      )
    })
  })
})
