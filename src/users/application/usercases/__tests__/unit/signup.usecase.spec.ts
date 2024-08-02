import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { SignupUseCase } from '../../signup.usecase'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'
import { ConflictError } from '@/shared/domain/errors/conflict-error'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'

describe('SignUp UseCase unit tests', () => {
  let sut: UseCaseInterface<SignupUseCase.Input, SignupUseCase.Output>
  let repository: UserRepository.RepositoryInterface
  let hashProvider: HashProvider

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    hashProvider = new BcryptjsHashProvider()
    sut = new SignupUseCase.UseCase(repository, hashProvider)
  })

  it('should not be able to register with same email twice', async () => {
    const spyInsert = jest.spyOn(repository, 'insert')

    const props = UserDataBuilder()
    repository['items'] = [new UserEntity(props)]

    expect(() => sut.execute(props)).rejects.toThrow(
      new ConflictError('Email address already in use'),
    )

    expect(spyInsert).not.toHaveBeenCalled()
  })

  it('should throw error when name is not provided', async () => {
    const spyInsert = jest.spyOn(repository, 'insert')

    const props = UserDataBuilder()

    expect(() => sut.execute({ ...props, name: null })).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )

    expect(spyInsert).not.toHaveBeenCalled()
  })

  it('should throw error when email is not provided', async () => {
    const spyInsert = jest.spyOn(repository, 'insert')

    const props = UserDataBuilder()

    expect(() => sut.execute({ ...props, email: null })).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )

    expect(spyInsert).not.toHaveBeenCalled()
  })

  it('should throw error when password is not provided', async () => {
    const spyInsert = jest.spyOn(repository, 'insert')

    const props = UserDataBuilder()

    expect(() => sut.execute({ ...props, password: null })).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )

    expect(spyInsert).not.toHaveBeenCalled()
  })

  it('should create a user', async () => {
    const spyInsert = jest.spyOn(repository, 'insert')

    const props = UserDataBuilder()
    const result = await sut.execute(props)

    expect(spyInsert).toHaveBeenCalled()
    expect(result.id).toBeDefined()
    expect(result.name).toEqual(props.name)
    expect(result.email).toEqual(props.email)
    expect(result.createdAt).toBeInstanceOf(Date)
  })
})
