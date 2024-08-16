import { UserOutput } from '@/users/application/dtos/user-output'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class UserPresenter {
  @ApiProperty({ description: 'User ID' })
  id: string

  @ApiProperty({ description: 'User Name' })
  name: string

  @ApiProperty({ description: 'User E-mail' })
  email: string

  @ApiProperty({ description: 'User creation date' })
  @Transform(({ value }: { value: Date }) => value.toISOString())
  createdAt: Date

  constructor(output: UserOutput) {
    this.id = output.id
    this.name = output.name
    this.email = output.email
    this.createdAt = output.createdAt
  }
}
