import { instanceToPlain } from 'class-transformer'
import { PaginationPresenter } from '../../pagination.presenter'
import { CollectionPresenter } from '../../collection.presenter'

class StubCollectionPresenter extends CollectionPresenter {
  data = [1, 2, 3]
}

describe('CollectionPresenter unit tests', () => {
  let sut: CollectionPresenter

  beforeEach(() => {
    sut = new StubCollectionPresenter({
      currentPage: 1,
      lastPage: 1,
      perPage: 5,
      total: 5,
    })
  })

  it('should return a collection presenter', () => {
    expect(sut['paginationPresenter']).toBeInstanceOf(PaginationPresenter)
    expect(sut['paginationPresenter'].currentPage).toBe(1)
    expect(sut['paginationPresenter'].lastPage).toBe(1)
    expect(sut['paginationPresenter'].perPage).toBe(5)
    expect(sut['paginationPresenter'].total).toBe(5)
  })

  it('should transform to presenter', () => {
    const output = instanceToPlain(sut)

    expect(output).toStrictEqual({
      data: [1, 2, 3],
      meta: {
        currentPage: 1,
        lastPage: 1,
        perPage: 5,
        total: 5,
      },
    })
  })
})
