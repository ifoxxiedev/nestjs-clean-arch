import { DynamicModule, Module } from '@nestjs/common'
import { EnvConfigService } from './env-config.service'
import { ConfigModule, ConfigModuleOptions } from '@nestjs/config'
import { join } from 'node:path'

@Module({
  imports: [],
  providers: [EnvConfigService],
  exports: [EnvConfigService],
})
export class EnvConfigModule extends ConfigModule {
  static forRoot(options: ConfigModuleOptions = {}): DynamicModule {
    const env = process.env.NODE_ENV || 'development'
    console.log('ENV', env)
    return ConfigModule.forRoot({
      ...options,
      envFilePath: [join(__dirname, '../../../../', `.env.${env}`)],
    })
  }
}
