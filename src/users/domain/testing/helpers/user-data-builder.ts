import { faker } from '@faker-js/faker'
import { UserProps } from '../../entities/user.entity'
import { v4 as uuid } from 'uuid'

export function UserDataBuilder(props?: Partial<UserProps>): UserProps {
  return {
    name: props?.name ?? faker.person.fullName(),
    email: props?.email ?? faker.internet.email(),
    password: props?.password ?? faker.internet.password(),
    createdAt: props?.createdAt ?? new Date(),
  }
}

export function UserDataBuilderWithId(props?: Partial<UserProps>): UserProps {
  return {
    id: props?.id ?? uuid(),
    name: props?.name ?? faker.person.fullName(),
    email: props?.email ?? faker.internet.email(),
    password: props?.password ?? faker.internet.password(),
    createdAt: props?.createdAt ?? new Date(),
  }
}
