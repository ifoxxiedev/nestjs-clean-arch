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
  UseGuards,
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
import { UserOutput } from '../application/dtos/user-output'
import { UserPresenter } from './presenters/user.presenter'
import { UserCollectionPresenter } from './presenters/user-collection.presenter'
import { AuthService } from '@/auth/infrastructure/auth.service'
import { AuthGuard } from '@/auth/infrastructure/auth.guard'

@Controller('users')
export class UsersController {
  @Inject(GetUserUseCase.UseCase)
  private getUserUseCase: GetUserUseCase.UseCase
  @Inject(ListUsersUseCase.UseCase)
  private listUsersUseCase: ListUsersUseCase.UseCase
  @Inject(UpdateUserUseCase.UseCase)
  private updateUserUseCase: UpdateUserUseCase.UseCase
  @Inject(UpdatePasswordUseCase.UseCase)
  private updatePasswordUseCase: UpdatePasswordUseCase.UseCase
  @Inject(SignInUseCase.UseCase)
  private signInUseCase: SignInUseCase.UseCase
  @Inject(SignUpUseCase.UseCase)
  private signUpUseCase: SignUpUseCase.UseCase
  @Inject(DeleteUserUseCase.UseCase)
  private deleteUseCase: DeleteUserUseCase.UseCase

  // Code smell :)
  @Inject(AuthService)
  private authService: AuthService

  static userToResponse(output: UserOutput) {
    return new UserPresenter(output)
  }

  static listUsersToResponse(output: ListUsersUseCase.Output) {
    return new UserCollectionPresenter(output)
  }

  @Get()
  @UseGuards(AuthGuard)
  async search(@Query() filters: ListUsersDto) {
    const output = await this.listUsersUseCase.execute(filters)
    return UsersController.listUsersToResponse(output)
  }

  @Get('/:id')
  @UseGuards(AuthGuard)
  async findOne(@Param('id') id: string) {
    return UsersController.userToResponse(
      await this.getUserUseCase.execute({ id }),
    )
  }

  @Post('/signup')
  async signUp(@Body() createUserDto: SignUpDto) {
    return UsersController.userToResponse(
      await this.signUpUseCase.execute(createUserDto),
    )
  }

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() signInDto: SignInDto) {
    const output = await this.signInUseCase.execute(signInDto)
    return this.authService.generateJwt(output.id)
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return UsersController.userToResponse(
      await this.updateUserUseCase.execute({ id, ...updateUserDto }),
    )
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  async updatePassword(
    @Param('id') id: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ) {
    return UsersController.userToResponse(
      await this.updatePasswordUseCase.execute({ id, ...updatePasswordDto }),
    )
  }

  @Delete('/:id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.deleteUseCase.execute({ id })
  }
}
