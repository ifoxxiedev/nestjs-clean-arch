import { SearchResult } from '@/shared/domain/repositories/searchable-repository-contracts'

import { PaginationOutputMapper } from '../../pagination-output'

describe('PaginationOutput unit tests', () => {
  it('should convert search result in a pagination output', () => {
    // Arrange

    const searchResult = new SearchResult({
      currentPage: 1,
      filter: undefined,
      sort: '',
      sortDir: 'asc',
      perPage: 10,
      total: 1,
      items: ['fake'] as any,
    })

    const sut = PaginationOutputMapper.toOutput(
      searchResult.items,
      searchResult,
    )

    expect(sut).toEqual({
      currentPage: 1,
      perPage: 10,
      total: 1,
      items: ['fake'] as any,
      lastPage: 1,
    })
  })
})
