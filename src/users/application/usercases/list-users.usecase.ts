import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserOutput, UserOutputMapper } from '../dtos/user-output'
import { UseCaseInterface } from '@/shared/application/usecases/use-case'
import { SearchInput } from '@/shared/application/dtos/search-input'
import {
  PaginationOutput,
  PaginationOutputMapper,
} from '@/shared/application/dtos/pagination-output'

export namespace ListUsersUseCase {
  export type Input = SearchInput<string>
  export type Output = PaginationOutput<UserOutput>

  export class UseCase implements UseCaseInterface<Input, Output> {
    constructor(
      private readonly userRepository: UserRepository.RepositoryInterface,
    ) {}

    async execute(input: Input): Promise<PaginationOutput<UserOutput>> {
      const params = new UserRepository.SearchParams(input)
      const searchResult = await this.userRepository.search(params)

      return this.toOutput(searchResult)
    }

    async toOutput(
      searchResult: UserRepository.SearchResult,
    ): Promise<PaginationOutput<UserOutput>> {
      return PaginationOutputMapper.toOutput<UserOutput>(
        searchResult.items.map(item => UserOutputMapper.toOutput(item)),
        searchResult,
      )
    }
  }
}
