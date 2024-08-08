import { UpdatePasswordUseCase } from '@/users/application/usercases/update-password.usecase'

export class UpdatePasswordDto
  implements Omit<UpdatePasswordUseCase.Input, 'id'>
{
  oldPassword: string
  password: string
}
