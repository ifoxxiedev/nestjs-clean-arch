import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserOutput, UserOutputMapper } from '../dtos/user-output'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'

export namespace GetUserUseCase {
  export type Input = {
    id: string
  }

  export type Output = UserOutput

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
    ) {}

    async execute(input: Input): Promise<Output> {
      const user = await this.userRepository.findById(input.id)
      return UserOutputMapper.toOutput(user)
    }
  }
}
