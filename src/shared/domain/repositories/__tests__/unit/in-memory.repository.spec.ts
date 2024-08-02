import { v4 as uuid } from 'uuid'
import {
  AbstractEntity,
  AbstractEntityProps,
} from '@/shared/domain/entities/entity'
import { InMemoryRepository } from '../../in-memory.repository'
import { NotFoundError } from '@/shared/domain/errors/not-found-error'

type StubEntityProps = AbstractEntityProps & {
  name: string
  price: number
}

class StubEntity extends AbstractEntity<StubEntityProps> {
  get name() {
    return this.name
  }

  get price() {
    return this.price
  }
}

class StubInMemoryRepository extends InMemoryRepository<StubEntity> {}

describe('InMemoryRepository unit tests', () => {
  let sut: StubInMemoryRepository
  beforeEach(() => {
    sut = new StubInMemoryRepository()
  })

  it('should insert a new record', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    await sut.insert(entity)

    expect(entity.toJSON()).toStrictEqual(sut.items[0].toJSON())
  })

  it('should throw error when get entity by id and not exists', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    expect(() => sut.findById(entity.id)).rejects.toThrow(NotFoundError)
  })

  it('should return an entity by id when it exists', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    await sut.insert(entity)
    const result = await sut.findById(entity.id)

    expect(result.toJSON()).toStrictEqual(entity.toJSON())
  })

  it('should return all entities', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    await sut.insert(entity)
    const results = await sut.findAll()

    expect(results.map(item => item.toJSON())).toStrictEqual([entity.toJSON()])
  })

  it('should throw error when update entity does not exists', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    expect(() => sut.update(entity)).rejects.toThrow(NotFoundError)
  })

  it('should update a entity', async () => {
    const entity = new StubEntity({ name: 'create', price: 10, id: uuid() })
    await sut.insert(entity)

    const entityUpdate = new StubEntity({
      name: 'updated',
      price: 20,
      id: entity.id,
    })

    await sut.update(entityUpdate)
    expect(sut.items[0].toJSON()).toStrictEqual(entityUpdate.toJSON())
  })

  it('should throw error when delete entity does not exists', async () => {
    const entity = new StubEntity({ name: '', price: 10, id: uuid() })
    expect(() => sut.deleteById(entity.id)).rejects.toThrow(NotFoundError)
  })

  it('should delete a entity', async () => {
    const entity = new StubEntity({ name: 'create', price: 10, id: uuid() })
    await sut.insert(entity)

    await sut.deleteById(entity.id)
    expect(sut.items[0]).toBeUndefined()
    expect(sut.items).toHaveLength(0)
  })
})
