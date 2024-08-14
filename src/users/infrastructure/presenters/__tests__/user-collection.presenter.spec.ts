import { classToPlain, instanceToPlain } from 'class-transformer'
import { UserCollectionPresenter } from '../user-collection.presenter'
import { UserDataBuilderWithId } from '@/users/domain/testing/helpers/user-data-builder'
import { UserOutput } from '@/users/application/dtos/user-output'
import { PaginationPresenter } from '@/shared/infrastructure/presenters/pagination.presenter'
import { UserPresenter } from '../user.presenter'

describe('CollectionPresenter unit tests', () => {
  it('should return a collection presenter', () => {
    const props = UserDataBuilderWithId() as UserOutput

    const sut = new UserCollectionPresenter({
      items: [props],
      total: 5,
      perPage: 5,
      currentPage: 1,
      lastPage: 1,
    })

    expect(sut.meta).toBeInstanceOf(PaginationPresenter)
    expect(sut.meta).toMatchObject({
      currentPage: 1,
      perPage: 5,
      lastPage: 1,
      total: 5,
    })

    expect(sut.data).toStrictEqual([new UserPresenter(props)])
  })

  it('should transform to presenter', () => {
    const props = UserDataBuilderWithId() as UserOutput

    const sut = instanceToPlain(
      new UserCollectionPresenter({
        items: [props],
        total: 5,
        perPage: 5,
        currentPage: 1,
        lastPage: 1,
      }),
    )

    expect(sut).toMatchObject({
      meta: {
        currentPage: 1,
        perPage: 5,
        lastPage: 1,
        total: 5,
      },
      data: [instanceToPlain(new UserPresenter(props))],
    })
  })
})
