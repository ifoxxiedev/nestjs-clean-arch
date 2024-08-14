import { SortDirection } from '@/shared/domain/repositories/searchable-repository-contracts'
import { ListUsersUseCase } from '@/users/application/usercases/list-users.usecase'
import { IsNumber, IsOptional, IsString } from 'class-validator'

export class ListUsersDto implements ListUsersUseCase.Input {
  @IsOptional()
  @IsNumber()
  page?: number

  @IsOptional()
  @IsNumber()
  perPage?: number

  @IsOptional()
  @IsString()
  sort?: string

  @IsOptional()
  @IsString()
  sortDir?: SortDirection

  @IsOptional()
  @IsString()
  filter?: string
}
