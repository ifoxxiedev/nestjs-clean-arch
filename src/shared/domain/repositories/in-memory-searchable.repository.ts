import { AbstractEntity } from '@/shared/domain/entities/entity'

import { InMemoryRepository } from './in-memory.repository'
import {
  SearchableRepositoryInterface,
  SearchParams,
  SearchResult,
} from './searchable-repository-contracts'

export abstract class InMemorySearchableRepository<T extends AbstractEntity>
  extends InMemoryRepository<T>
  implements SearchableRepositoryInterface<T>
{
  sortableFields: string[] = []

  async search(query: SearchParams): Promise<SearchResult<T>> {
    const itemsFiltered = await this.applyFilter([...this.items], query.filter)

    const itemsSorted = await this.applySort(
      itemsFiltered,
      query.sort,
      query.sortDir,
    )

    const itemsPaginated = await this.applyPaginator(
      itemsSorted,
      query.page,
      query.perPage,
    )

    return new SearchResult<T>({
      currentPage: query.page,
      perPage: query.perPage,
      items: itemsPaginated,
      total: itemsSorted.length,
      filter: query.filter,
      sort: query.sort,
      sortDir: query.sortDir,
    })
  }

  protected abstract applyFilter(
    items: T[],
    filter: string | null,
  ): Promise<T[]>

  protected async applySort(
    items: T[],
    sort: SearchParams['sort'],
    sortDir: SearchParams['sortDir'],
  ): Promise<T[]> {
    if (!sort || !this.sortableFields.includes(sort)) {
      return items
    }

    return [...items].sort((a, b) => {
      const [aField, bField] = [a.props[sort], b.props[sort]]

      if (aField < bField) {
        if (sortDir === 'asc') return -1
        return 1
      }
      if (aField > bField) {
        if (sortDir === 'asc') return 1
        return -1
      }

      return 0
    })
  }

  protected async applyPaginator(
    items: T[],
    page: SearchParams['page'],
    perPage: SearchParams['perPage'],
  ): Promise<T[]> {
    if (!items) {
      return []
    }

    if (!page || !perPage) {
      return items
    }

    const start = (page - 1) * perPage
    const end = start + perPage

    return items.slice(start, end)
  }
}
