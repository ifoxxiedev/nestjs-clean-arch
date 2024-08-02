import { AbstractEntity } from '@/shared/domain/entities/entity'
import { SearchResult } from '@/shared/domain/repositories/searchable-repository-contracts'

export type PaginationOutput<I> = {
  items: I[]
  total?: number
  currentPage?: number
  lastPage?: number
  perPage?: number
}

export class PaginationOutputMapper {
  static toOutput<I>(
    items: I[],
    result: SearchResult<AbstractEntity>,
  ): PaginationOutput<I> {
    return {
      items,
      total: result.total,
      currentPage: result.currentPage,
      lastPage: result.lastPage,
      perPage: result.perPage,
    }
  }
}
