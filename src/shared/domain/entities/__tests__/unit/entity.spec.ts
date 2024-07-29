import { validate as uuidValidate } from 'uuid'
import { AbstractEntity, AbstractEntityProps } from '../../entity'

type StubEntityProps = AbstractEntityProps & {
  prop1: string
  prop2: number
}

class StubEntity extends AbstractEntity<StubEntityProps> {
  getProps() {
    return this.props
  }
}

describe('Entity unit tests', () => {
  it('should set props and id', () => {
    const props = { prop1: '1', prop2: 2 }
    const stub = new StubEntity(props)

    expect(stub).toBeInstanceOf(StubEntity)
    expect(stub.id).toBeDefined()
    expect(stub.getProps().prop1).toBe(props.prop1)
    expect(stub.getProps().prop2).toBe(props.prop2)
    expect(uuidValidate(stub.id)).toBe(true)
    expect(stub.getProps()).toEqual(props)
  })

  it('should accept a valid id', () => {
    const id = '34f905ea-35b6-4a9a-a1b0-ac4ce64e524f'
    const props = { id, prop1: '1', prop2: 2 }
    const stub = new StubEntity(props)

    expect(uuidValidate(stub.id)).toBe(true)
    expect(stub.getProps().id).toEqual(props.id)
  })

  it('should convert an entity to js object', () => {
    const id = '34f905ea-35b6-4a9a-a1b0-ac4ce64e524f'
    const props = { id, prop1: '1', prop2: 2 }
    const stub = new StubEntity(props)

    expect(uuidValidate(stub.id)).toBe(true)
    expect(stub.toJSON()).toStrictEqual({
      id: props.id,
      prop1: props.prop1,
      prop2: props.prop2,
    })
  })
})
