import {
  SearchParams,
  SearchResult,
} from '../../searchable-repository-contracts'

describe('SearchableRepository unit tests', () => {
  describe('SearchParams tests', () => {
    it('page prop', () => {
      const searchParams = new SearchParams()
      expect(searchParams.page).toBe(1)

      const params = [
        { page: null, expected: 1 },
        { page: undefined, expected: 1 },
        { page: '', expected: 1 },
        { page: 'test', expected: 1 },
        { page: 0, expected: 1 },
        { page: -1, expected: 1 },
        { page: 5.5, expected: 1 },
        { page: false, expected: 1 },
        { page: {}, expected: 1 },
        { page: [], expected: 1 },
        { page: 1, expected: 1 },
        { page: 2, expected: 2 },
      ]

      params.forEach(param => {
        const searchParams = new SearchParams({ page: param.page as any })
        expect(searchParams.page).toBe(param.expected)
      })
    })

    it('perPage prop', () => {
      const params = [
        { perPage: null, expected: 1 },
        { perPage: undefined, expected: 1 },
        { perPage: '', expected: 1 },
        { perPage: 'test', expected: 1 },
        { perPage: 0, expected: 1 },
        { perPage: -1, expected: 1 },
        { perPage: 5.5, expected: 1 },
        { perPage: false, expected: 1 },
        { perPage: true, expected: 15 },
        { perPage: {}, expected: 1 },
        { perPage: [], expected: 1 },
        { perPage: 1, expected: 1 },
        { perPage: 2, expected: 2 },
      ]

      params.forEach(param => {
        const searchParams = new SearchParams({ perPage: param.perPage as any })
        expect(searchParams.perPage).toBe(param.expected)
      })
    })

    it('sort prop', () => {
      const params = [
        { sort: null, expected: null },
        { sort: undefined, expected: null },
        { sort: '', expected: null },
        { sort: 0, expected: '0' },
        { sort: -1, expected: '-1' },
        { sort: 1, expected: '1' },
        { sort: false, expected: 'false' },
        { sort: true, expected: 'true' },
        { sort: 'param', expected: 'param' },
        { sort: [], expected: '' },
        { sort: {}, expected: '[object Object]' },
      ]

      params.forEach(param => {
        const searchParams = new SearchParams({ sort: param.sort as any })
        expect(searchParams.sort).toBe(param.expected)
      })
    })

    it('sort dir', () => {
      const searchParams = new SearchParams({ sort: null, sortDir: 'asc' })
      expect(searchParams.sortDir).toBe(null)

      const params = [
        { sortDir: null, expected: 'desc' },
        { sortDir: undefined, expected: 'desc' },
        { sortDir: 'foo', expected: 'desc' },
        { sortDir: [], expected: 'desc' },
        { sortDir: {}, expected: 'desc' },
        { sortDir: 'asc', expected: 'asc' },
        { sortDir: 'dev', expected: 'desc' },
        { sortDir: 'DESC', expected: 'desc' },
        { sortDir: 'ASC', expected: 'asc' },
      ]

      params.forEach(param => {
        const searchParams = new SearchParams({
          sort: 'field',
          sortDir: param.sortDir as any,
        })

        expect(searchParams.sortDir).toBe(param.expected)
      })
    })

    it('filter', () => {
      const params = [
        { filter: null, expected: null },
        { filter: undefined, expected: null },
        { filter: '', expected: null },
        { filter: 'param', expected: 'param' },
        { filter: [], expected: '' },
        { filter: {}, expected: '[object Object]' },
      ]

      params.forEach(param => {
        const searchParams = new SearchParams({
          filter: param.filter as any,
        })

        expect(searchParams.filter).toBe(param.expected)
      })
    })
  })

  describe('SearchResult Props', () => {
    it('constructor props', () => {
      const data = [
        {
          props: {
            items: ['test1', 'test2', 'test3', 'teste4'] as any,
            currentPage: 1,
            total: 4,
            perPage: 2,
            sort: null,
            sortDir: null,
            filter: null,
          },
          result: {
            lastPage: 2,
          },
        },
        {
          props: {
            items: ['test1', 'test2', 'test3', 'teste4'] as any,
            currentPage: 1,
            total: 4,
            perPage: 2,
            sort: 'name',
            sortDir: 'asc',
            filter: 'test',
          },
          result: {
            lastPage: 2,
          },
        },
        {
          props: {
            items: ['test1', 'test2', 'test3', 'teste4'] as any,
            currentPage: 1,
            total: 4,
            perPage: 4,
            sort: 'name',
            sortDir: 'asc',
            filter: 'test',
          },
          result: {
            lastPage: 1,
          },
        },
        {
          props: {
            items: ['test1', 'test2', 'test3', 'teste4'] as any,
            currentPage: 1,
            total: 4,
            perPage: 5,
            sort: 'name',
            sortDir: 'asc',
            filter: 'test',
          },
          result: {
            lastPage: 1,
          },
        },
        {
          props: {
            items: ['test1', 'test2', 'test3', 'teste4'] as any,
            currentPage: 1,
            total: 54,
            perPage: 10,
            sort: 'name',
            sortDir: 'asc',
            filter: 'test',
          },
          result: {
            lastPage: 6,
          },
        },
      ]

      data.forEach(item => {
        const sut = new SearchResult(item.props as any)
        expect(sut.toJSON()).toStrictEqual({ ...item.props, ...item.result })
      })
    })
  })
})
