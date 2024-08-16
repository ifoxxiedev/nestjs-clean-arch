import {
  AbstractEntity,
  AbstractEntityProps,
} from '@/shared/domain/entities/entity'
import { InMemorySearchableRepository } from '../../in-memory-searchable.repository'
import {
  SearchParams,
  SearchResult,
} from '../../searchable-repository-contracts'

type StubEntityProps = AbstractEntityProps & {
  name: string
  price: number
}

class StubEntity extends AbstractEntity<StubEntityProps> {}

class StubInMemorySearchableRepository extends InMemorySearchableRepository<StubEntity> {
  sortableFields: string[] = ['name']

  protected async applyFilter(
    items: StubEntity[],
    filter: string | null,
  ): Promise<StubEntity[]> {
    if (!filter) {
      return items
    }

    return items.filter(item => {
      const value = item.props.name.toLocaleLowerCase()
      return value.includes(filter.toLowerCase())
    })
  }
}

describe('InMemorySearchableRepository unit tests', () => {
  let sut: StubInMemorySearchableRepository

  beforeEach(() => {
    sut = new StubInMemorySearchableRepository()
  })

  describe('applyFilter method', () => {
    it("should'nt filter items when filter param is null", async () => {
      const items = [new StubEntity({ name: 'item1', price: 10 })]
      const spy = jest.spyOn(items, 'filter')
      const result = await sut['applyFilter'](items, null)

      expect([result[0].toJSON()]).toEqual([items[0].toJSON()])
      expect(spy).not.toHaveBeenCalled()
    })

    it('should filter items when filter param is exists', async () => {
      const items = [
        new StubEntity({ name: 'a', price: 10 }),
        new StubEntity({ name: 'b', price: 10 }),
      ]

      const spy = jest.spyOn(items, 'filter')
      const result = await sut['applyFilter'](items, 'b')

      expect(spy).toHaveBeenCalled()
      expect([result[0].toJSON()]).toEqual([items[1].toJSON()])
      expect(result).toHaveLength(1)
    })

    it('should filter items even though filter param is UpperCase', async () => {
      const items = [
        new StubEntity({ name: 'a', price: 10 }),
        new StubEntity({ name: 'b', price: 10 }),
      ]

      const spy = jest.spyOn(items, 'filter')
      const result = await sut['applyFilter'](items, 'B')

      expect(spy).toHaveBeenCalled()
      expect([result[0].toJSON()]).toEqual([items[1].toJSON()])
      expect(result).toHaveLength(1)
    })

    it('should filter items and return empty list', async () => {
      const items = [
        new StubEntity({ name: 'a', price: 10 }),
        new StubEntity({ name: 'b', price: 10 }),
      ]

      const spy = jest.spyOn(items, 'filter')
      const result = await sut['applyFilter'](items, 'c')

      expect(spy).toHaveBeenCalled()
      expect(result).toHaveLength(0)
    })
  })

  describe('applySort method', () => {
    it("shouldn't sort items with sort value was not passed", async () => {
      const items = [
        new StubEntity({ name: 'b', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
      ]

      const spyOn = jest.spyOn(items, 'sort')
      const result = await sut['applySort'](items, null, 'asc')

      expect(result).toStrictEqual(items)
      expect(spyOn).not.toHaveBeenCalled()
    })

    it("shouldn't sort items with sort field that's not included in sortableFields", async () => {
      const items = [
        new StubEntity({ name: 'b', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
      ]

      const spyOn = jest.spyOn(items, 'sort')

      const result = await sut['applySort'](items, 'price', 'asc')
      expect(result).toStrictEqual(items)
      expect(spyOn).not.toHaveBeenCalled()
    })

    it('should not ascending items when sort field is the same', async () => {
      const items = [
        new StubEntity({ name: 'a', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'a', price: 12 }),
      ]

      const result = await sut['applySort'](items, 'name', 'asc')
      expect(result).toStrictEqual(items)
    })

    it('should sort ascending items when sort field exists and included in sortableFields', async () => {
      const items = [
        new StubEntity({ name: 'b', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'c', price: 12 }),
      ]

      const result = await sut['applySort'](items, 'name', 'asc')
      expect(result[0]).toStrictEqual(items[1])
    })

    it('should sort descending items when sort field exists and included in sortableFields', async () => {
      const items = [
        new StubEntity({ name: 'b', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'c', price: 12 }),
      ]

      const result = await sut['applySort'](items, 'name', 'desc')
      expect(result[0]).toStrictEqual(items[2])
    })
  })

  describe('applyPaginate method', () => {
    it('should return empty items if items is invalid', async () => {
      const items = null
      const result = await sut['applyPaginator'](items, 1, 2)
      expect(result).toHaveLength(0)
    })

    it('should return items if page is invalid', async () => {
      const items = [new StubEntity({ name: 'b', price: 11 })]
      let result = await sut['applyPaginator'](items, null, 2)
      expect(result).toHaveLength(items.length)

      result = await sut['applyPaginator'](items, undefined, 2)
      expect(result).toHaveLength(items.length)
    })

    it('should return items if perPage is invalid', async () => {
      const items = [new StubEntity({ name: 'b', price: 11 })]
      let result = await sut['applyPaginator'](items, 1, null)
      expect(result).toHaveLength(items.length)

      result = await sut['applyPaginator'](items, 1, undefined)
      expect(result).toHaveLength(items.length)
    })

    it('should return items paginated', async () => {
      const items = [
        new StubEntity({ name: 'b', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'c', price: 13 }),
        new StubEntity({ name: 'd', price: 14 }),
        new StubEntity({ name: 'e', price: 15 }),
        new StubEntity({ name: 'f', price: 16 }),
      ]

      const spy = jest.spyOn(items, 'slice')

      const result = await sut['applyPaginator'](items, 1, 2)
      expect(result).toHaveLength(2)
      expect(result).toStrictEqual(items.slice(0, 2))
      expect(spy).toHaveBeenCalled()
    })
  })

  describe('search method', () => {
    it('should apply only pagination when the all params are null', async () => {
      const entity = new StubEntity({ name: 'b', price: 11 })
      const items = Array(16).fill(entity)

      sut.items = items

      const result = await sut.search(new SearchParams())

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(15)
      expect(result.total).toEqual(16)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(15)
      expect(result.sort).toEqual(null)
      expect(result.filter).toEqual(null)
      expect(result.sortDir).toEqual(null)
    })

    it('should apply only pagination when the other params are null', async () => {
      const entity = new StubEntity({ name: 'b', price: 11 })
      const items = Array(16).fill(entity)

      sut.items = items

      const result = await sut.search(
        new SearchParams({
          page: 1,
          perPage: 2,
          filter: null,
          sort: null,
          sortDir: null,
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(2)
      expect(result.total).toEqual(16)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(2)
      expect(result.sort).toEqual(null)
      expect(result.filter).toEqual(null)
      expect(result.sortDir).toEqual(null)
    })

    it('should filter and apply pagination', async () => {
      const items = [
        new StubEntity({ name: 'test', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'TEST', price: 13 }),
        new StubEntity({ name: 'tESt', price: 14 }),
      ]

      sut.items = items

      const result = await sut.search(
        new SearchParams({
          page: 1,
          perPage: 2,
          filter: 'TEST',
          sort: null,
          sortDir: null,
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(2)
      expect(result.total).toEqual(3)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(2)
      expect(result.filter).toEqual('TEST')
      expect(result.sort).toEqual(null)
      expect(result.sortDir).toEqual(null)
    })

    it('should descending sort and apply pagination', async () => {
      const items = [
        new StubEntity({ name: 'b', price: 13 }),
        new StubEntity({ name: 'd', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'c', price: 14 }),
      ]

      sut.items = items

      const result = await sut.search(
        new SearchParams({
          page: 1,
          perPage: 2,
          sort: 'name',
          sortDir: 'desc',
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(2)
      expect(result.items[0]).toStrictEqual(items[1])
      expect(result.total).toEqual(4)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(2)
      expect(result.filter).toEqual(null)
      expect(result.sort).toEqual('name')
      expect(result.sortDir).toEqual('desc')
    })

    it('should ascending sort and apply pagination', async () => {
      const items = [
        new StubEntity({ name: 'b', price: 13 }),
        new StubEntity({ name: 'd', price: 11 }),
        new StubEntity({ name: 'a', price: 12 }),
        new StubEntity({ name: 'c', price: 14 }),
      ]

      sut.items = items

      const result = await sut.search(
        new SearchParams({
          page: 1,
          perPage: 2,
          sort: 'name',
          sortDir: 'asc',
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(2)
      expect(result.items[0]).toStrictEqual(items[2])
      expect(result.total).toEqual(4)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(2)
      expect(result.filter).toEqual(null)
      expect(result.sort).toEqual('name')
      expect(result.sortDir).toEqual('asc')
    })

    it('should search, filter, sort and paginate', async () => {
      const items = [
        new StubEntity({ name: 'test', price: 13 }),
        new StubEntity({ name: 'a', price: 11 }),
        new StubEntity({ name: 'e', price: 11 }),
        new StubEntity({ name: 'TEST', price: 12 }),
        new StubEntity({ name: 'TeSt', price: 14 }),
      ]

      sut.items = items

      let result = await sut.search(
        new SearchParams({
          page: 1,
          perPage: 2,
          filter: 'test',
          sort: 'name',
          sortDir: 'asc',
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(2)
      expect(result.items[0]).toStrictEqual(items[3])
      expect(result.total).toEqual(3)
      expect(result.currentPage).toEqual(1)
      expect(result.perPage).toEqual(2)
      expect(result.filter).toEqual('test')
      expect(result.sort).toEqual('name')
      expect(result.sortDir).toEqual('asc')

      result = await sut.search(
        new SearchParams({
          page: 2,
          perPage: 2,
          filter: 'test',
          sort: 'name',
          sortDir: 'asc',
        }),
      )

      expect(result).toBeInstanceOf(SearchResult)
      expect(result.items).toHaveLength(1)
      expect(result.items[0]).toStrictEqual(items[0])
      expect(result.total).toEqual(3)
      expect(result.currentPage).toEqual(2)
      expect(result.perPage).toEqual(2)
      expect(result.filter).toEqual('test')
      expect(result.sort).toEqual('name')
      expect(result.sortDir).toEqual('asc')
    })
  })
})
