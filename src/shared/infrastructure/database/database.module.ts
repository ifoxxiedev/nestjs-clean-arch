import { DynamicModule, Global, Module } from '@nestjs/common'
import { PrismaService } from './prisma/prisma.service'
import { EnvConfigModule } from '../env-config/env-config.module'
import { PrismaClient } from '@prisma/client'

@Global()
@Module({
  imports: [EnvConfigModule],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {
  static forTestPrisma(prismaClient: PrismaClient): DynamicModule {
    const providers = [
      {
        provide: PrismaService,
        useFactory: () => prismaClient as PrismaService,
      },
    ]

    return {
      module: DatabaseModule,
      providers: [...providers],
      exports: [...providers],
    }
  }
}
