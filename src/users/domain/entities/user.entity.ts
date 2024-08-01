import {
  AbstractEntity,
  AbstractEntityProps,
} from '@/shared/domain/entities/entity'
import { UserRules, UserValidatorFactory } from '../validators/user.validator'
import { EntityValidationError } from '@/shared/domain/errors/validation-error'

export type UserProps = AbstractEntityProps & {
  name: string
  email: string
  password: string
  createdAt?: Date
}

export class UserEntity extends AbstractEntity<UserProps> {
  constructor(props: UserProps) {
    super(props)
    UserEntity.validate(props)
    this.props.createdAt = this.props.createdAt ?? new Date()
  }

  updateName(value: string): void {
    UserEntity.validate({ ...this.props, name: value })
    this.name = value
  }

  updatePassword(value: string): void {
    UserEntity.validate({ ...this.props, password: value })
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

  static validate(props: UserProps) {
    const validator = UserValidatorFactory.create()

    if (!validator.validate(new UserRules(props))) {
      throw new EntityValidationError(validator.errors)
    }
  }
}
