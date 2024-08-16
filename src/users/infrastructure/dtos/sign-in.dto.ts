import { SignInUseCase } from '@/users/application/usercases/signin.usecase'
import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class SignInDto implements SignInUseCase.Input {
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
