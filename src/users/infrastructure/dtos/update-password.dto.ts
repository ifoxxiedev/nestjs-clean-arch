import { UpdatePasswordUseCase } from '@/users/application/usercases/update-password.usecase'
import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class UpdatePasswordDto
  implements Omit<UpdatePasswordUseCase.Input, 'id'>
{
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Current password' })
  oldPassword: string

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'New password' })
  password: string
}
