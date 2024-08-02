import { Injectable } from '@nestjs/common'
import { BadRequestError } from '../errors/bad-request-error'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { HashProvider } from '@/shared/application/providers/hash-provider'

export namespace SignupUseCase {
  export type Input = {
    name: string
    email: string
    password: string
  }

  export type Output = {
    id: string
    name: string
    email: string
    createdAt: Date
  }

  export class UseCase {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
      private readonly hashProvider: HashProvider,
    ) {}

    async execute(input: Input): Promise<Output> {
      const { email, name, password } = input
      if (!email || !name || !password) {
        throw new BadRequestError('Input data not provided')
      }

      await this.userRepository.emailExists(email)
      const hashPassword = await this.hashProvider.generateHash(password)

      const entity = new UserEntity({ ...input, password: hashPassword })
      await this.userRepository.insert(entity)

      return entity.toJSON()
    }
  }
}
