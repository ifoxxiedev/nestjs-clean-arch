import { AbstractEntity } from '@/shared/domain/entities/entity'
import { RepositoryInterface } from './repository-contracts'
import { NotFoundError } from '../errors/not-found-error'
import { InMemoryRepository } from './in-memory.repository'
import { SearchableRepositoryInterface } from './searchable-repository-contracts'

export type PaginatedSearchOutput<T> = {
  data: T[]
}

export type PaginatedSearchInput = {
  page: number
  limit: number
}

export abstract class InMemorySearchableRepository<T extends AbstractEntity>
  extends InMemoryRepository<T>
  implements
    SearchableRepositoryInterface<
      T,
      PaginatedSearchInput,
      PaginatedSearchOutput<T>
    >
{
  async search(query: PaginatedSearchInput): Promise<PaginatedSearchOutput<T>> {
    const data = this.items
    return { data }
  }
}
