import { SignUpUseCase } from '@/users/application/usercases/signup.usecase'
import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class SignUpDto implements SignUpUseCase.Input {
  @ApiProperty({ description: 'User name' })
  @IsString()
  @IsNotEmpty()
  name: string

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({ description: 'User email' })
  email: string

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'User password' })
  password: string
}
