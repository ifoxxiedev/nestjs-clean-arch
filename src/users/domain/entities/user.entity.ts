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

  updateName(value: string): void {
    this.name = value
  }

  updatePassword(value: string): void {
    this.password = value
  }

  get name() {
    return this.props.name
  }

  private set name(value: string) {
    this.props.name = value
  }

  get email() {
    return this.props.email
  }

  get password() {
    return this.props.password
  }

  private set password(value: string) {
    this.props.password = value
  }

  get createdAt() {
    return this.props.createdAt
  }
}
