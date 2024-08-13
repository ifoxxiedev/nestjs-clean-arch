import { instanceToPlain } from 'class-transformer'
import {
  PaginationPresenter,
  PaginationPresenterProps,
} from '../../pagination.presenter'

describe('PaginationPresenter unit tests', () => {
  it('should return a user presenter', () => {
    const props = {
      currentPage: 1,
      lastPage: 1,
      perPage: 5,
      total: 5,
    }
    const sut = new PaginationPresenter(props)

    expect(sut.currentPage).toEqual(props.currentPage)
    expect(sut.lastPage).toEqual(props.lastPage)
    expect(sut.perPage).toEqual(props.perPage)
    expect(sut.total).toEqual(props.total)
  })

  it('should transform to presenter', () => {
    const sut = new PaginationPresenter({
      currentPage: '1' as any,
      lastPage: '1' as any,
      perPage: '5' as any,
      total: '5' as any,
    })

    const output = instanceToPlain(sut)

    expect(output).toStrictEqual({
      currentPage: 1,
      lastPage: 1,
      perPage: 5,
      total: 5,
    })
  })
})
