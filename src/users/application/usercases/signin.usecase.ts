import { BadRequestError } from '../../../shared/application/errors/bad-request-error'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { UserOutput, UserOutputMapper } from '../dtos/user-output'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'
import { InvalidCredentials } from '@/shared/application/errors/invalid-credentials.error'

export namespace SignInUseCase {
  export type Input = {
    email: string
    password: string
  }

  export type Output = UserOutput

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
      private readonly hashProvider: HashProvider,
    ) {}

    async execute(input: Input): Promise<Output> {
      const { email, password } = input
      if (!email || !password) {
        throw new BadRequestError('Input data not provided')
      }

      const user = await this.userRepository.findByEmail(email)
      const passwordsMatch = await this.hashProvider.compareHash(
        password,
        user.password,
      )

      if (!passwordsMatch) {
        throw new InvalidCredentials()
      }

      return UserOutputMapper.toOutput(user)
    }
  }
}
