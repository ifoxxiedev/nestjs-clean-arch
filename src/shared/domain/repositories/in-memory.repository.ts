import { AbstractEntity } from '@/shared/domain/entities/entity'
import { RepositoryInterface } from './repository-contracts'
import { NotFoundError } from '../errors/not-found-error'

export abstract class InMemoryRepository<T extends AbstractEntity>
  implements RepositoryInterface<T>
{
  public items: T[] = []

  async insert(data: T): Promise<void> {
    this.items.push(data)
  }

  private async _getIndex(id: string): Promise<number> {
    const index = this.items.findIndex(item => item.id === id)
    if (index === -1) {
      throw new NotFoundError('Entity not found')
    }

    return index
  }

  private async _get(id: string): Promise<T> {
    const entity = this.items.find(item => item.id === id)
    if (!entity) {
      throw new NotFoundError('Entity not found')
    }

    return entity
  }

  findById(id: string): Promise<T> {
    return this._get(id)
  }

  async findAll(): Promise<T[]> {
    return this.items
  }

  async update(data: T): Promise<void> {
    const index = await this._getIndex(data.id)
    this.items.splice(index, 1, data)
  }

  async deleteById(id: string): Promise<void> {
    const index = await this._getIndex(id)
    this.items.splice(index, 1)
  }
}
