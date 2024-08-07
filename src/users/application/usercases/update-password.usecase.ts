import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserOutput, UserOutputMapper } from '../dtos/user-output'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'
import { HashProvider } from '@/shared/application/providers/hash-provider'
import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'

export namespace UpdatePasswordUseCase {
  export type Input = {
    id: string
    oldPassword: string
    password: string
  }

  export type Output = UserOutput

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
      private readonly hashProvider: HashProvider,
    ) {}

    async execute(input: Input): Promise<Output> {
      if (!input.id) {
        throw new BadRequestError('Id is required')
      }

      if (!input.oldPassword) {
        throw new BadRequestError('Current Password is required')
      }

      if (!input.password) {
        throw new BadRequestError('New Password is required')
      }

      const user = await this.userRepository.findById(input.id)

      console.log(input, user)

      const passwordsMatch = await this.hashProvider.compareHash(
        input.oldPassword,
        user.password,
      )

      if (!passwordsMatch) {
        throw new InvalidPasswordError()
      }

      const passwordHash = await this.hashProvider.generateHash(input.password)
      user.updatePassword(passwordHash)

      await this.userRepository.update(user)

      return UserOutputMapper.toOutput(user)
    }
  }
}
