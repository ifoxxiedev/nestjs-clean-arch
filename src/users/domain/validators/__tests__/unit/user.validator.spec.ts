import {
  UserRules,
  UserValidator,
  UserValidatorFactory,
} from '../../user.validator'
import { UserProps } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'

let sut: UserValidator

describe('UserValidator unit tests', () => {
  beforeEach(() => {
    sut = UserValidatorFactory.create()
    jest.clearAllMocks()
  })

  describe('Name field', () => {
    it('Invalidation cases for name field', () => {
      const expectedErrors = [
        'name should not be empty',
        'name must be a string',
        'name must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(new UserRules({} as UserProps))
      expect(isValid).toBeFalsy()
      expect(sut.errors['name']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when name field is empty', () => {
      const expectedErrors = ['name should not be empty']

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          name: '',
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['name']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when name field is not a string', () => {
      const expectedErrors = [
        'name must be a string',
        'name must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          name: 10 as any,
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['name']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when name field is greater than two hundred and fifty-five', () => {
      const expectedErrors = [
        'name must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          name: 'a'.repeat(256),
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['name']).toStrictEqual(expectedErrors)
    })

    it('Valid case for name field', () => {
      const isValid = sut.validate(new UserRules(UserDataBuilder({})))

      expect(isValid).toBeTruthy()
      expect(sut.errors).toBe(null)
    })
  })

  describe('Email field', () => {
    it('Invalidation cases for email field', () => {
      const expectedErrors = [
        'email must be an email',
        'email must be a string',
        'email should not be empty',
        'email must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(new UserRules({} as UserProps))
      expect(isValid).toBeFalsy()
      expect(sut.errors['email']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when email field is empty', () => {
      const expectedErrors = [
        'email must be an email',
        'email should not be empty',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          email: '',
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['email']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when email field is not a string', () => {
      const expectedErrors = [
        'email must be an email',
        'email must be a string',
        'email must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          email: 10 as any,
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['email']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when email field is not a email', () => {
      const expectedErrors = ['email must be an email']

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          email: 'a.com',
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['email']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when email field is greater than two hundred and fifty-five', () => {
      const expectedErrors = [
        'email must be an email',
        'email must be shorter than or equal to 255 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          email: 'a'.repeat(256),
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['email']).toStrictEqual(expectedErrors)
    })

    it('Valid case for email field', () => {
      const isValid = sut.validate(new UserRules(UserDataBuilder({})))

      expect(isValid).toBeTruthy()
      expect(sut.errors).toBe(null)
    })
  })

  describe('Password field', () => {
    it('Invalidation cases for password field', () => {
      const expectedErrors = [
        'password should not be empty',
        'password must be a string',
        'password must be shorter than or equal to 100 characters',
      ]

      const isValid = sut.validate(new UserRules({} as UserProps))
      expect(isValid).toBeFalsy()
      expect(sut.errors['password']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when password field is empty', () => {
      const expectedErrors = ['password should not be empty']

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          password: '',
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['password']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when password field is not a string', () => {
      const expectedErrors = [
        'password must be a string',
        'password must be shorter than or equal to 100 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          password: 10 as any,
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['password']).toStrictEqual(expectedErrors)
    })

    it('Invalidation case when password field is greater than a hundred characters ', () => {
      const expectedErrors = [
        'password must be shorter than or equal to 100 characters',
      ]

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          password: 'a'.repeat(101),
        } as unknown as UserProps),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['password']).toStrictEqual(expectedErrors)
    })

    it('Valid case for password field', () => {
      const isValid = sut.validate(new UserRules(UserDataBuilder({})))

      expect(isValid).toBeTruthy()
      expect(sut.errors).toBe(null)
    })
  })

  describe('CreatedAt field', () => {
    it('Invalidation cases for createdAt field', () => {
      const expectedErrors = ['createdAt must be a Date instance']

      const isValid = sut.validate(
        new UserRules({
          ...UserDataBuilder({}),
          createdAt: 1 as any,
        }),
      )
      expect(isValid).toBeFalsy()
      expect(sut.errors['createdAt']).toStrictEqual(expectedErrors)
    })

    it('Valid case for createdAt field', () => {
      const isValid = sut.validate(new UserRules(UserDataBuilder({})))

      expect(isValid).toBeTruthy()
      expect(sut.errors).toBe(null)
    })
  })
})
