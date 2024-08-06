import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { InMemoryUserRepository } from '@/users/infrastructure/database/in-memory/user-in-memory.repository'
import { SortDirection } from '@/shared/domain/repositories/searchable-repository-contracts'
import { ListUsersUseCase } from '../../list-users.usecase'

describe('ListUsersUseCase unit tests', () => {
  let sut: ListUsersUseCase.UseCase
  let repository: UserRepository.RepositoryInterface

  beforeEach(() => {
    repository = new InMemoryUserRepository()
    sut = new ListUsersUseCase.UseCase(repository)
  })

  describe('toOutput', () => {
    it('empty toOutput method', async () => {
      // Arrange

      const searchResult = new UserRepository.SearchResult({
        currentPage: 1,
        filter: undefined,
        sort: '',
        sortDir: 'asc',
        perPage: 10,
        total: 1,
        items: [] as any,
      })

      // Act
      const result = await sut.toOutput(searchResult)

      // Assert
      expect(result).toStrictEqual({
        currentPage: 1,
        items: [] as any,
        lastPage: 1,
        perPage: 10,
        total: 1,
      })
    })

    it('toOutput method ', async () => {
      // Arrange
      const entity = new UserEntity(UserDataBuilder())

      const searchResult = new UserRepository.SearchResult({
        currentPage: 1,
        filter: undefined,
        sort: '',
        sortDir: 'asc',
        perPage: 10,
        total: 1,
        items: [entity],
      })

      // Act
      const result = await sut.toOutput(searchResult)

      // Assert
      expect(result).toStrictEqual({
        currentPage: 1,
        items: [entity.toJSON()],
        lastPage: 1,
        perPage: 10,
        total: 1,
      })
    })
  })

  describe('execute', () => {
    it('should return a ascending list of entities', async () => {
      const createdAt = new Date()
      const items = Array(2)
        .fill(0)
        .map((_, i) => {
          createdAt.setSeconds(createdAt.getSeconds() + i)
          return new UserEntity(UserDataBuilder({ createdAt }))
        })

      repository['items'] = items

      const searchInput = {
        page: 1,
        perPage: 10,
        sort: '',
        sortDir: null,
        filter: '',
      }

      const result = await sut.execute(searchInput)

      expect(result).toStrictEqual({
        currentPage: 1,
        lastPage: 1,
        perPage: 10,
        total: 2,
        items: items.map(item => item.toJSON()),
      })
    })

    it('should return a descending list of entities', async () => {
      const createdAt = new Date()
      const items = Array(2)
        .fill(0)
        .map((_, i) => {
          createdAt.setSeconds(createdAt.getSeconds() + i)
          return new UserEntity(UserDataBuilder({ createdAt }))
        })

      repository['items'] = items

      const searchInput = {
        page: 1,
        perPage: 10,
        sort: '',
        sortDir: 'desc' as SortDirection,
        filter: '',
      }

      const result = await sut.execute(searchInput)

      expect(result).toStrictEqual({
        currentPage: 1,
        lastPage: 1,
        perPage: 10,
        total: 2,
        items: items.map(item => item.toJSON()),
      })
    })

    it('should return a sorted and filtered list of entities', async () => {
      const createdAt = new Date()
      const names = {
        0: 'a',
        1: 'AA',
        2: 'Aa',
        3: 'b',
        4: 'c',
        5: 'd',
      }

      const items = Array(3)
        .fill(0)
        .map((_, i) => {
          createdAt.setSeconds(createdAt.getSeconds() + i)
          return new UserEntity(UserDataBuilder({ createdAt, name: names[i] }))
        })

      repository['items'] = items

      const searchInput = {
        page: 1,
        perPage: 2,
        sort: 'name',
        sortDir: 'asc' as SortDirection,
        filter: 'a',
      }

      const result = await sut.execute(searchInput)

      expect(result).toStrictEqual({
        currentPage: 1,
        lastPage: 2,
        perPage: 2,
        total: 3,
        items: [items[1].toJSON(), items[2].toJSON()],
      })
    })

    it('should return second page with sorted and filtered list of entities', async () => {
      const createdAt = new Date()
      const names = {
        0: 'a',
        1: 'AA',
        2: 'Aa',
        3: 'b',
        4: 'c',
        5: 'd',
      }

      const items = Array(3)
        .fill(0)
        .map((_, i) => {
          createdAt.setSeconds(createdAt.getSeconds() + i)
          return new UserEntity(UserDataBuilder({ createdAt, name: names[i] }))
        })

      repository['items'] = items

      const searchInput = {
        page: 2,
        perPage: 2,
        sort: 'name',
        sortDir: 'asc' as SortDirection,
        filter: 'a',
      }

      const result = await sut.execute(searchInput)

      expect(result).toStrictEqual({
        currentPage: 2,
        lastPage: 2,
        perPage: 2,
        total: 3,
        items: [items[0].toJSON()],
      })
    })

    it('should return one page with data sorted and filtered by descending', async () => {
      const createdAt = new Date()
      const names = {
        0: 'a',
        1: 'AA',
        2: 'Aa',
        3: 'b',
        4: 'c',
        5: 'd',
      }

      const items = Array(3)
        .fill(0)
        .map((_, i) => {
          createdAt.setSeconds(createdAt.getSeconds() + i)
          return new UserEntity(UserDataBuilder({ createdAt, name: names[i] }))
        })

      repository['items'] = items

      const searchInput = {
        page: 1,
        perPage: 3,
        sort: 'name',
        sortDir: 'desc' as SortDirection,
        filter: 'a',
      }

      const result = await sut.execute(searchInput)

      expect(result).toStrictEqual({
        currentPage: 1,
        lastPage: 1,
        perPage: 3,
        total: 3,
        items: [items[0].toJSON(), items[2].toJSON(), items[1].toJSON()],
      })
    })
  })
})
