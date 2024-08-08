import { SignInUseCase } from '@/users/application/usercases/signin.usecase'

export class SignInDto implements SignInUseCase.Input {
  email: string
  password: string
}
