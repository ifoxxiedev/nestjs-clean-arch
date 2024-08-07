import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserOutput, UserOutputMapper } from '../dtos/user-output'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { BadRequestError } from '@/shared/application/errors/bad-request-error'

export namespace UpdateUserUseCase {
  export type Input = {
    id: string
    name: string
  }

  export type Output = UserOutput

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
    ) {}

    async execute(input: Input): Promise<Output> {
      if (!input.id) {
        throw new BadRequestError('Id is required')
      }

      if (!input.name) {
        throw new BadRequestError('Name is required')
      }

      const user = await this.userRepository.findById(input.id)
      user.updateName(input.name)

      await this.userRepository.update(user)

      return UserOutputMapper.toOutput(user)
    }
  }
}
