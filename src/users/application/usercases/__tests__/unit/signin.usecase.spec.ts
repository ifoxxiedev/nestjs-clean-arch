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
import { SignInUseCase } from '../../signin.usecase'
import { NotFoundException } from '@nestjs/common'
import { InvalidCredentials } from '@/shared/application/errors/invalid-credentials.error'

describe('SignIn UseCase unit tests', () => {
  let sut: UseCaseInterface<SignInUseCase.Input, SignInUseCase.Output>
  let repository: UserRepository.RepositoryInterface
  let hashProvider: HashProvider

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    hashProvider = new BcryptjsHashProvider()
    sut = new SignInUseCase.UseCase(repository, hashProvider)
  })

  it('should throw error when email is not provided', async () => {
    const spyFindByEmail = jest.spyOn(repository, 'findByEmail')

    const entity = UserDataBuilder()

    expect(() => sut.execute({ ...entity, email: null })).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )

    expect(spyFindByEmail).not.toHaveBeenCalled()
  })

  it('should throw error when password is not provided', async () => {
    const spyFindByEmail = jest.spyOn(repository, 'findByEmail')

    const props = UserDataBuilder()

    expect(() => sut.execute({ ...props, password: null })).rejects.toThrow(
      new BadRequestError('Input data not provided'),
    )

    expect(spyFindByEmail).not.toHaveBeenCalled()
  })

  it('should throw error user is not found', async () => {
    const spyFindByEmail = jest.spyOn(repository, 'findByEmail')

    const props = UserDataBuilder()

    expect(() => sut.execute({ ...props })).rejects.toThrow(
      new NotFoundException(`Entity not found using email ${props.email}`),
    )

    expect(spyFindByEmail).toHaveBeenCalled()
  })

  it('should throw error user is found but password does not match', async () => {
    const spyFindByEmail = jest.spyOn(repository, 'findByEmail')

    const entity = new UserEntity(UserDataBuilder())
    await repository.insert(entity)

    expect(() =>
      sut.execute({ email: entity.email, password: 'wrong-password' }),
    ).rejects.toThrow(new InvalidCredentials())

    expect(spyFindByEmail).toHaveBeenCalled()
  })

  it('should sign in a user', async () => {
    const spyFindByEmail = jest.spyOn(repository, 'findByEmail')
    const hashedPassword = await hashProvider.generateHash('password')

    const entity = new UserEntity({
      ...UserDataBuilder(),
      password: hashedPassword,
    })

    await repository.insert(entity)

    const result = await sut.execute({
      email: entity.email,
      password: 'password',
    })

    expect(spyFindByEmail).toHaveBeenCalled()
    expect(result.id).toBeDefined()
    expect(result.name).toEqual(entity.name)
    expect(result.email).toEqual(entity.email)
    expect(result.password).toEqual(entity.password)
    expect(result.createdAt).toBeInstanceOf(Date)
  })
})
