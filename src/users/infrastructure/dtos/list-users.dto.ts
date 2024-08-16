import { SortDirection } from '@/shared/domain/repositories/searchable-repository-contracts'
import { ListUsersUseCase } from '@/users/application/usercases/list-users.usecase'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional } from 'class-validator'

export class ListUsersDto implements ListUsersUseCase.Input {
  @IsOptional()
  @ApiPropertyOptional({ description: 'Page Number' })
  page?: number

  @IsOptional()
  @ApiPropertyOptional({ description: 'Page Size' })
  perPage?: number

  @IsOptional()
  @ApiPropertyOptional({ description: 'Sort Field' })
  sort?: string

  @IsOptional()
  @ApiPropertyOptional({ description: 'Sort Direction, asc or desc' })
  sortDir?: SortDirection

  @IsOptional()
  @ApiPropertyOptional({ description: 'Filter fild' })
  filter?: string
}
