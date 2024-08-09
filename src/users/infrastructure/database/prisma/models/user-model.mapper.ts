import { ValidationError } from '@/shared/domain/errors/validation-error'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { User } from '@prisma/client'

export class UserModelMapper {
  static toEntity(user: User) {
    try {
      return new UserEntity({
        id: user.id,
        email: user.email,
        password: user.password,
        name: user.name,
        createdAt: user.createdAt,
      })
    } catch (err) {
      throw new ValidationError('An entity not be loaded')
    }
  }

  static toPersistence(userEntity: UserEntity): User {
    return {
      id: userEntity.id,
      email: userEntity.email,
      password: userEntity.password,
      name: userEntity.name,
      createdAt: userEntity.createdAt,
    }
  }
}
