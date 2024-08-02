import { v4 as uuid } from 'uuid'

export type AbstractEntityProps = {
  id?: string
}

export abstract class AbstractEntity<
  T extends AbstractEntityProps = AbstractEntityProps,
> {
  constructor(protected readonly props: T) {
    this.props.id = this.props.id ?? uuid()
  }

  get id() {
    return this.props.id
  }

  toJSON(): Required<T> {
    return this.props as Required<T>
  }
}
