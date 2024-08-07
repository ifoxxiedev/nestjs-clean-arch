import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserEntity } from '@/users/domain/entities/user.entity'

import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { DeleteUserUseCase } from '../../delete-user.usecase'

describe('DeleteUser usecase unit tests', () => {
  let sut: UseCaseInterface<DeleteUserUseCase.Input, DeleteUserUseCase.Output>
  let repository: UserRepository.RepositoryInterface

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    sut = new DeleteUserUseCase.UseCase(repository)
  })

  it('should throw error when user not found by id', async () => {
    const spyDeleteById = jest.spyOn(repository, 'deleteById')

    const entity = new UserEntity(UserDataBuilder())

    expect(() => sut.execute({ id: entity.id })).rejects.toThrow(
      new NotFoundError('Entity not found'),
    )

    expect(spyDeleteById).toHaveBeenCalled()
  })

  it('should delete user by id', async () => {
    const spyDeleteById = jest.spyOn(repository, 'deleteById')

    const entity = new UserEntity(UserDataBuilder())
    await repository.insert(entity)

    let users = await repository.findAll()
    expect(users).toHaveLength(1)

    await sut.execute({ id: entity.id })

    users = await repository.findAll()

    expect(users).toHaveLength(0)
    expect(spyDeleteById).toHaveBeenCalled()
  })
})
