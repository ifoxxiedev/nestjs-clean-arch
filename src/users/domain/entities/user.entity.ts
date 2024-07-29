import {
  AbstractEntity,
  AbstractEntityProps,
} from '@/shared/domain/entities/entity'
import { v4 as uuid } from 'uuid'

export type UserProps = AbstractEntityProps & {
  name: string
  email: string
  password: string
  createdAt?: Date
}

export class UserEntity extends AbstractEntity<UserProps> {
  constructor(props: UserProps) {
    super(props)
    this.props.createdAt = this.props.createdAt ?? new Date()
  }

  get name() {
    return this.props.name
  }

  get email() {
    return this.props.email
  }

  get password() {
    return this.props.password
  }

  get createdAt() {
    return this.props.createdAt
  }
}
