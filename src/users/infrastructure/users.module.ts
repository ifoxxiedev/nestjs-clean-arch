import { Module } from '@nestjs/common'
import { UsersController } from './users.controller'
import { SignupUseCase } from '../application/usercases/signup.usecase'
import { InMemoryUserRepository } from './database/in-memory/user-in-memory.repository'
import { BcryptjsHashProvider } from './providers/hash-provider/bcryptjs-hash-provider'
import { SignInUseCase } from '../application/usercases/signin.usecase'

const injectDependency = (
  clazz: new (...args: any) => void,
  inject: string[],
) => ({
  provide: clazz,
  inject: inject,
  useFactory: (...args: any[]) => {
    return new clazz(...args)
  },
})

@Module({
  controllers: [UsersController],
  providers: [
    {
      provide: 'UserRepository',
      useClass: InMemoryUserRepository,
    },
    {
      provide: 'HashProvider',
      useClass: BcryptjsHashProvider,
    },
    injectDependency(SignInUseCase.UseCase, ['UserRepository', 'HashProvider']),
    injectDependency(SignupUseCase.UseCase, ['UserRepository', 'HashProvider']),
  ],
})
export class UsersModule {}
