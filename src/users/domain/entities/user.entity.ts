import { v4 as uuid } from 'uuid'

export type UserProps = {
  id?: string
  name: string
  email: string
  password: string
  createdAt?: Date
}

export class UserEntity {
  constructor(public readonly props: UserProps) {
    this.props.id = this.props.id ?? uuid({ random: [...new Uint8Array(16)] })
    this.props.createdAt = this.props.createdAt ?? new Date()
  }

  getId() {
    return this.props.id
  }
}
