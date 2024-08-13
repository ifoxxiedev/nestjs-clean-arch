import { CollectionPresenter } from '@/shared/infrastructure/presenters/collection.presenter'
import { UserPresenter } from './user.presenter'
import { ListUsersUseCase } from '@/users/application/usercases/list-users.usecase'

export class UserCollectionPresenter extends CollectionPresenter {
  data: UserPresenter[]

  constructor({ items, ...paginationProps }: ListUsersUseCase.Output) {
    super({
      currentPage: paginationProps.currentPage,
      lastPage: paginationProps.lastPage,
      perPage: paginationProps.perPage,
      total: paginationProps.total,
    })

    this.data = items.map(item => new UserPresenter(item))
  }
}
