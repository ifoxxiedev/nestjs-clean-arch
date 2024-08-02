import { AbstractEntity } from '@/shared/domain/entities/entity'

export interface RepositoryInterface<E extends AbstractEntity> {
  insert(data: E): Promise<void>
  findById(id: string): Promise<E>
  findAll(): Promise<E[]>
  update(data: E): Promise<void>
  deleteById(id: string): Promise<void>
}
