import { AbstractEntity } from '@/shared/domain/entities/entity'

import { InMemoryRepository } from './in-memory.repository'
import {
  SearchableRepositoryInterface,
  SearchParams,
  SearchResult,
} from './searchable-repository-contracts'

export abstract class InMemorySearchableRepository<T extends AbstractEntity>
  extends InMemoryRepository<T>
  implements SearchableRepositoryInterface<T, string>
{
  async search(query: SearchParams): Promise<SearchResult<T, string>> {
    const data = this.items

    return new SearchResult({
      items: data,
      currentPage: query.page,
      total: data.length,
      perPage: query.perPage,
      filter: query.filter,
      sort: query.sort,
      sortDir: query.sortDir,
    })
  }
}
