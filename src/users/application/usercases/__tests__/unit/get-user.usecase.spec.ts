import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { SignupUseCase } from '../../signup.usecase'
import { BcryptjsHashProvider } from '@/users/infrastructure/providers/hash-provider/bcryptjs-hash-provider'

import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserEntity } from '@/users/domain/entities/user.entity'

import { GetUserUseCase } from '../../get-user.usecase'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'

describe('GetUser usecase unit tests', () => {
  let sut: UseCaseInterface<GetUserUseCase.Input, GetUserUseCase.Output>
  let repository: UserRepository.RepositoryInterface

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    sut = new GetUserUseCase.UseCase(repository)
  })

  it('should throw error when user not found by id', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const entity = new UserEntity(UserDataBuilder())

    expect(() => sut.execute({ id: entity.id })).rejects.toThrow(
      new NotFoundError('Entity not found'),
    )

    expect(spyFindById).toHaveBeenCalled()
  })

  it('should get a user by id', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')

    const entity = new UserEntity(UserDataBuilder())
    await repository.insert(entity)

    const result = await sut.execute({ id: entity.id })

    expect(spyFindById).toHaveBeenCalled()
    expect(result.id).toBeDefined()
    expect(result.name).toEqual(result.name)
    expect(result.email).toEqual(result.email)
    expect(result.createdAt).toBeInstanceOf(Date)
  })
})
