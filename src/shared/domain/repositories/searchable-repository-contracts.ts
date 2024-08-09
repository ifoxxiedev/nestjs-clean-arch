import { AbstractEntity } from '../entities/entity'
import { RepositoryInterface } from './repository-contracts'

export type SortDirection = 'asc' | 'desc'

export type SearchProps<Filter = string> = {
  page?: number
  perPage?: number
  sort?: string | null
  sortDir?: SortDirection | null
  filter?: Filter
}

export type SearchResultProps<E extends AbstractEntity, Filter> = {
  items: E[]
  total: number
  currentPage: number
  sort?: string | null
  sortDir?: SortDirection | null
  perPage?: number | null
  filter: Filter | null
}

export class SearchResult<E extends AbstractEntity, Filter = string> {
  readonly items: E[]
  readonly total: number
  readonly currentPage: number
  readonly lastPage?: number
  readonly sort?: string | null
  readonly sortDir?: SortDirection | null
  readonly perPage?: number | null
  readonly filter: Filter | null

  constructor(props: SearchResultProps<E, Filter>) {
    this.items = props.items
    this.currentPage = props.currentPage
    this.perPage = props.perPage
    this.total = props.total
    this.lastPage = Math.ceil(this.total / (this.perPage || 1))
    this.sort = props.sort ?? null
    this.sortDir = props.sortDir ?? null
    this.filter = props.filter ?? null
  }

  toJSON(forceEntity = false) {
    return {
      items: forceEntity ? this.items.map(item => item.toJSON()) : this.items,
      total: this.total,
      currentPage: this.currentPage,
      sort: this.sort,
      sortDir: this.sortDir,
      perPage: this.perPage,
      lastPage: this.lastPage,
      filter: this.filter,
    }
  }
}

export class SearchParams<Filter = string> {
  protected _page?: number = 1
  protected _perPage?: number = 15
  protected _sort?: string | null = null
  protected _sortDir?: SortDirection | null = 'asc'
  protected _filter?: Filter | null = null

  constructor(props: SearchProps<Filter> = {}) {
    this.page = props.page ?? 1
    this.perPage = props.perPage ?? 15
    this.sort = props.sort
    this.sortDir = props.sortDir ?? 'desc'
    this.filter = props.filter
  }

  get page(): number {
    return this._page
  }

  private set page(value: number) {
    let _page = +value
    if (Number.isNaN(_page) || _page < 1 || parseInt(_page as any) !== _page) {
      _page = 1
    }
    this._page = _page
  }

  get perPage(): number {
    return this._perPage
  }

  private set perPage(value: number) {
    let _perPage = value === (true as any) ? this._perPage : +value
    if (
      Number.isNaN(_perPage) ||
      _perPage <= 0 ||
      parseInt(_perPage as any) !== _perPage
    ) {
      _perPage = 1
    }
    this._perPage = _perPage
  }

  get sort(): string | null {
    return this._sort
  }

  private set sort(value: string | null) {
    this._sort =
      value === null || value === undefined || value === '' ? null : `${value}`
  }

  get sortDir(): SortDirection | null {
    return this._sortDir
  }

  private set sortDir(value: SortDirection | null) {
    if (!this.sort) {
      this._sortDir = null
      return
    }

    const dir = `${value}`.toLowerCase()
    if (dir !== 'asc' && dir !== 'desc') {
      this._sortDir = 'desc'
      return
    }

    this._sortDir = dir as SortDirection
  }

  get filter(): Filter | null {
    return this._filter
  }

  private set filter(value: Filter | null) {
    this._filter =
      value === null || value === undefined || value === '' ? null : value
  }
}

export interface SearchableRepositoryInterface<
  T extends AbstractEntity,
  Filter = string,
  SearchInput extends SearchParams<Filter> = SearchParams<Filter>,
  SearchOutput extends SearchResult<T, Filter> = SearchResult<T, Filter>,
> extends RepositoryInterface<T> {
  sortableFields: string[]

  search: (query: SearchInput) => Promise<SearchOutput>
}
