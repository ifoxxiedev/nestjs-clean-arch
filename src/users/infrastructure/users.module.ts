import { Module } from '@nestjs/common'
import { UsersController } from './users.controller'
import { SignupUseCase } from '../application/usercases/signup.usecase'
import { InMemoryUserRepository } from './database/in-memory/user-in-memory.repository'
import { BcryptjsHashProvider } from './providers/hash-provider/bcryptjs-hash-provider'
import { UserRepository } from '../domain/repositories/user-repository.interface'
import { HashProvider } from '@/shared/application/providers/hash-provider'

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
    {
      provide: SignupUseCase.UseCase,
      inject: ['UserRepository', 'HashProvider'],
      useFactory: (
        userRepository: UserRepository.RepositoryInterface,
        bcryptjsHashProvider: HashProvider,
      ) => {
        return new SignupUseCase.UseCase(userRepository, bcryptjsHashProvider)
      },
    },
  ],
})
export class UsersModule {}
