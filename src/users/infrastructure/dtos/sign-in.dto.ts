import { SignUpUseCase } from '@/users/application/usercases/signup.usecase'

export class SignInDto implements SignUpUseCase.Input {
  name: string
  email: string
  password: string
}
