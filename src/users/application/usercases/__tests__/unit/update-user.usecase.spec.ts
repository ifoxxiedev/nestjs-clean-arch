import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserEntity } from '@/users/domain/entities/user.entity'

import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { UpdateUserUseCase } from '../../update-user.usecase'

describe('UpdateUseCase unit tests', () => {
  let sut: UseCaseInterface<UpdateUserUseCase.Input, UpdateUserUseCase.Output>
  let repository: UserRepository.RepositoryInterface

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    sut = new UpdateUserUseCase.UseCase(repository)
  })

  it('should throws error when id is not provided', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')

    expect(() =>
      sut.execute({ id: undefined, name: undefined }),
    ).rejects.toThrow(new NotFoundError('Id is required'))

    expect(spyFindById).not.toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when name is not provided', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')
    const entity = new UserEntity(UserDataBuilder())

    expect(() =>
      sut.execute({ id: entity.id, name: undefined }),
    ).rejects.toThrow(new NotFoundError('Name is required'))

    expect(spyFindById).not.toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should throws error when user is not found', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')
    const entity = new UserEntity(UserDataBuilder())

    expect(() =>
      sut.execute({ id: entity.id, name: entity.name }),
    ).rejects.toThrow(new NotFoundError('Entity not found'))

    expect(spyFindById).toHaveBeenCalled()
    expect(spyUpdate).not.toHaveBeenCalled()
  })

  it('should update a user', async () => {
    const spyFindById = jest.spyOn(repository, 'findById')
    const spyUpdate = jest.spyOn(repository, 'update')

    const newName = 'foo'
    const entity = new UserEntity(UserDataBuilder())
    await repository.insert(entity)

    const data = await sut.execute({ id: entity.id, name: newName })

    expect(spyFindById).toHaveBeenCalled()
    expect(spyUpdate).toHaveBeenCalled()

    expect(data.id).toEqual(entity.id)
    expect(data.createdAt).toEqual(entity.createdAt)
    expect(data.password).toEqual(entity.password)
    expect(data.email).toEqual(entity.email)
    expect(data.name).toEqual(newName)
  })
})
