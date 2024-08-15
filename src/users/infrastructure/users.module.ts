import { Module } from '@nestjs/common'
import { UsersController } from './users.controller'
import { InMemoryUserRepository } from './database/in-memory/user-in-memory.repository'
import { BcryptjsHashProvider } from './providers/hash-provider/bcryptjs-hash-provider'
import { SignInUseCase } from '../application/usercases/signin.usecase'
import { SignUpUseCase } from '../application/usercases/signup.usecase'
import { GetUserUseCase } from '../application/usercases/get-user.usecase'
import { ListUsersUseCase } from '../application/usercases/list-users.usecase'
import { DeleteUserUseCase } from '../application/usercases/delete-user.usecase'
import { UpdatePasswordUseCase } from '../application/usercases/update-password.usecase'
import { UpdateUserUseCase } from '../application/usercases/update-user.usecase'
import { injectDependency } from '@/shared/infrastructure/di/inject-dependency'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserPrismaRepository } from './database/prisma/repositories/user-prisma.repository'
import { AuthModule } from '@/auth/infrastructure/auth.module'

@Module({
  imports: [AuthModule],
  controllers: [UsersController],
  providers: [
    {
      provide: 'PrismaService',
      useClass: PrismaService,
    },
    {
      provide: 'HashProvider',
      useClass: BcryptjsHashProvider,
    },
    {
      provide: 'UserRepository',
      inject: ['PrismaService'],
      useFactory: (prismaService: PrismaService) => {
        return new UserPrismaRepository(prismaService)
      },
    },

    injectDependency(SignInUseCase.UseCase, ['UserRepository', 'HashProvider']),
    injectDependency(SignUpUseCase.UseCase, ['UserRepository', 'HashProvider']),
    injectDependency(UpdateUserUseCase.UseCase, ['UserRepository']),
    injectDependency(GetUserUseCase.UseCase, ['UserRepository']),
    injectDependency(ListUsersUseCase.UseCase, ['UserRepository']),
    injectDependency(DeleteUserUseCase.UseCase, ['UserRepository']),
    injectDependency(UpdatePasswordUseCase.UseCase, [
      'UserRepository',
      'HashProvider',
    ]),
  ],
})
export class UsersModule {}
