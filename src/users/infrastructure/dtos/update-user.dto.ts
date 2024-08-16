import { UpdateUserUseCase } from '@/users/application/usercases/update-user.usecase'
import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class UpdateUserDto implements Omit<UpdateUserUseCase.Input, 'id'> {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'New User Name' })
  name: string
}
