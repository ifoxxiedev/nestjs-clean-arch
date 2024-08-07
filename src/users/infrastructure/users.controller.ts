import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Inject,
} from '@nestjs/common'

import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { SignInUseCase } from '../application/usercases/signin.usecase'

@Controller('users')
export class UsersController {
  constructor(
    @Inject(SignInUseCase.UseCase) private signInUseCase: SignInUseCase.UseCase,
  ) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {}

  @Get()
  findAll() {}

  @Get(':id')
  findOne(@Param('id') id: string) {}

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {}

  @Delete(':id')
  remove(@Param('id') id: string) {}
}
