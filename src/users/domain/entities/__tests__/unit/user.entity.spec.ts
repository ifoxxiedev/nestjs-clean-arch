import { UserEntity, UserProps } from '../../user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'

describe('UserEntity unit tests', () => {
  let props: UserProps
  let entity: UserEntity

  beforeEach(() => {
    jest.clearAllMocks()
    UserEntity.validate = jest.fn()
    props = UserDataBuilder()
    entity = new UserEntity(props)
  })

  it('should create a new user entity and validate', () => {
    expect(entity).toBeInstanceOf(UserEntity)
    expect(UserEntity.validate).toHaveBeenCalledTimes(1)
  })

  it('should create a new user entity and return an id', () => {
    expect(entity.id).toBeDefined()
  })

  it('should create a new user entity and return name', () => {
    expect(entity.name).toBeDefined()
    expect(entity.name).toBe(props.name)
  })

  it('should create a new user entity and return email', () => {
    expect(entity.email).toBeDefined()
    expect(entity.email).toBe(props.email)
  })

  it('should create a new user entity and return password', () => {
    expect(entity.password).toBeDefined()
    expect(entity.password).toBe(props.password)
  })

  it('should create a new user entity and return createdAt', () => {
    expect(entity.createdAt).toBeDefined()
    expect(entity.createdAt).toBeInstanceOf(Date)
  })

  it('should updaye user name', () => {
    const expectedName = 'new name'
    entity.updateName(expectedName)

    expect(entity.name).toBe(expectedName)
    expect(UserEntity.validate).toHaveBeenCalledTimes(2)
  })

  it('should updaye user passwprd', () => {
    const expectedPassword = 'new password'
    entity.updatePassword(expectedPassword)

    expect(entity.password).toBe(expectedPassword)
    expect(UserEntity.validate).toHaveBeenCalledTimes(2)
  })
})
