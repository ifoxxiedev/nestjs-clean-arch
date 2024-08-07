import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'

export namespace DeleteUserUseCase {
  export type Input = {
    id: string
  }

  export type Output = void

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
    ) {}

    async execute(input: Input): Promise<Output> {
      await this.userRepository.deleteById(input.id)
    }
  }
}
