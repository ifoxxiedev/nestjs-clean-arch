import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserEntity } from '@/users/domain/entities/user.entity'

import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { UpdatePasswordUseCase } from '../../update-password.usecase'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'
import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'

describe('UpdatePassword unit tests', () => {
  let sut: UseCaseInterface<
    UpdatePasswordUseCase.Input,
    UpdatePasswordUseCase.Output
  >
  let repository: UserRepository.RepositoryInterface
  let hashProvider: HashProvider

  beforeEach(() => {
    jest.clearAllMocks()

    repository = new InMemoryUserRepository()
    hashProvider = new BcryptjsHashProvider()
    sut = new UpdatePasswordUseCase.UseCase(repository, hashProvider)
  })

  it('should throws error when id is not provided', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')

    expect(() =>
      sut.execute({
        id: undefined,
        oldPassword: undefined,
        password: undefined,
      }),
    ).rejects.toThrow(new BadRequestError('Id is required'))

    expect(spyFindById).not.toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when old password is not provided', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')
    const entity = new UserEntity(UserDataBuilder())

    expect(() =>
      sut.execute({
        id: entity.id,
        oldPassword: undefined,
        password: undefined,
      }),
    ).rejects.toThrow(new BadRequestError('Current Password is required'))

    expect(spyFindById).not.toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when new password is not provided', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')
    const entity = new UserEntity(UserDataBuilder())

    expect(() =>
      sut.execute({
        id: entity.id,
        oldPassword: entity.password,
        password: undefined,
      }),
    ).rejects.toThrow(new BadRequestError('New Password is required'))

    expect(spyFindById).not.toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when user is not found', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')
    const entity = new UserEntity(UserDataBuilder())

    expect(() =>
      sut.execute({
        id: entity.id,
        oldPassword: entity.password,
        password: '123456',
      }),
    ).rejects.toThrow(new NotFoundError('Entity not found'))

    expect(spyFindById).toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when password does not match', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')

    const entity = new UserEntity(UserDataBuilder())

    entity.updatePassword(await hashProvider.generateHash(entity.password))
    await repository.insert(entity)

    expect(() =>
      sut.execute({
        id: entity.id,
        oldPassword: '123456',
        password: '123456',
      }),
    ).rejects.toThrow(new InvalidPasswordError())

    expect(spyFindById).toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should update password', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')

    const oldPassword = '12345678'
    const entity = new UserEntity({
      ...UserDataBuilder(),
      password: oldPassword,
    })

    const expectedPasswordHash = await hashProvider.generateHash(
      entity.password,
    )

    entity.updatePassword(expectedPasswordHash)
    await repository.insert(entity)

    const data = await sut.execute({
      id: entity.id,
      oldPassword: oldPassword,
      password: '123456',
    })

    const checkNewPassword = await hashProvider.compareHash(
      '123456',
      data.password,
    )

    expect(spyFindById).toHaveBeenCalled()
    expect(spyUpdate).toHaveBeenCalled()

    expect(data.id).toEqual(entity.id)
    expect(data.createdAt).toEqual(entity.createdAt)
    expect(data.password).not.toEqual(expectedPasswordHash)
    expect(checkNewPassword).toBeTruthy()

    expect(data.email).toEqual(entity.email)
    expect(data.name).toEqual(data.name)
  })
})
