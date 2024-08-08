import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Inject,
  Query,
  HttpStatus,
  HttpCode,
  Put,
} from '@nestjs/common'
import { UpdateUserDto } from './dtos/update-user.dto'
import { SignInUseCase } from '../application/usercases/signin.usecase'
import { SignUpDto } from './dtos/sign-up.dto'
import { SignUpUseCase } from '../application/usercases/signup.usecase'
import { UpdateUserUseCase } from '../application/usercases/update-user.usecase'
import { UpdatePasswordUseCase } from '../application/usercases/update-password.usecase'
import { GetUserUseCase } from '../application/usercases/get-user.usecase'
import { ListUsersUseCase } from '../application/usercases/list-users.usecase'
import { DeleteUserUseCase } from '../application/usercases/delete-user.usecase'
import { UpdatePasswordDto } from './dtos/update-password.dto'
import { SignInDto } from './dtos/sign-in.dto'
import { ListUsersDto } from './dtos/list-users.dto'

@Controller('users')
export class UsersController {
  constructor(
    @Inject(GetUserUseCase.UseCase)
    private getUserInUseCase: GetUserUseCase.UseCase,
    @Inject(ListUsersUseCase.UseCase)
    private listUsersUseCase: ListUsersUseCase.UseCase,
    @Inject(UpdateUserUseCase.UseCase)
    private updateUserUseCase: UpdateUserUseCase.UseCase,
    @Inject(UpdatePasswordUseCase.UseCase)
    private updatePasswordUseCase: UpdatePasswordUseCase.UseCase,
    @Inject(SignInUseCase.UseCase)
    private signInUseCase: SignInUseCase.UseCase,
    @Inject(SignUpUseCase.UseCase)
    private signUpUseCase: SignUpUseCase.UseCase,
    @Inject(DeleteUserUseCase.UseCase)
    private deleteUseCase: DeleteUserUseCase.UseCase,
  ) {}

  @Get()
  search(@Query() filters: ListUsersDto) {
    return this.listUsersUseCase.execute(filters)
  }

  @Get('/:id')
  findOne(@Param('id') id: string) {
    return this.getUserInUseCase.execute({ id })
  }

  @Post('/signup')
  signUp(@Body() createUserDto: SignUpDto) {
    console.log(createUserDto)

    return this.signUpUseCase.execute(createUserDto)
  }

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  signIn(@Body() signInDto: SignInDto) {
    return this.signInUseCase.execute(signInDto)
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.updateUserUseCase.execute({ id, ...updateUserDto })
  }

  @Patch(':id')
  updatePassword(
    @Param('id') id: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    return this.updatePasswordUseCase.execute({ id, ...updatePasswordDto })
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.deleteUseCase.execute({ id })
  }
}
