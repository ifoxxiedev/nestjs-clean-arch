import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { InMemorySearchableRepository } from '@/shared/domain/repositories/in-memory-searchable.repository'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'

export class InMemoryUserRepository
  extends InMemorySearchableRepository<UserEntity>
  implements UserRepository.RepositoryInterface
{
  sortableFields: string[] = ['name', 'createdAt']

  protected async applyFilter(
    items: UserEntity[],
    filter: UserRepository.Filter,
  ): Promise<UserEntity[]> {
    if (!filter) {
      return items
    }

    return items.filter(item => {
      const value = item.props[filter]
      if (!value) {
        return true
      }

      return value.toLowerCase().includes(filter.toLowerCase())
    })
  }

  async findByEmail(email: string): Promise<UserEntity> {
    const found = this.items.find(entity => entity.email === email)
    if (!found) {
      throw new NotFoundError(`Entity not found using email ${email}`)
    }

    return found
  }

  async emailExists(email: string): Promise<void> {
    const found = this.items.find(entity => entity.email === email)
    if (found) {
      throw new NotFoundError('Email address already in use')
    }
  }
}
