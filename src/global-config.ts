import { NestFactory, Reflector } from '@nestjs/core'
import { AppModule } from './app.module'
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify'
import {
  ClassSerializerInterceptor,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common'
import { WrapperDataInterceptor } from './shared/infrastructure/interceptors/wrapper-data.interceptor'
import { ConflictErrorFilter } from './shared/infrastructure/filters/conflict-error.filter'
import { NotFoundErrorFilter } from './shared/infrastructure/filters/not-found-error.filter'
import { InvalidPasswordErrorFilter } from './shared/infrastructure/filters/invalid-password-error.filter'

import { InvalidCredentialsErrorFilter } from './shared/infrastructure/filters/invalid-credentials-error.filter'
import { UnauthorizedExceptionFilter } from './shared/infrastructure/filters/unauthorized-exception.filter'

export function applyGlobalConfig(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      errorHttpStatusCode: 422,
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )

  app.useGlobalInterceptors(
    new WrapperDataInterceptor(),
    new ClassSerializerInterceptor(app.get(Reflector)),
  )

  app.useGlobalFilters(
    new ConflictErrorFilter(),
    new NotFoundErrorFilter(),
    new InvalidPasswordErrorFilter(),
    new InvalidCredentialsErrorFilter(),
    new UnauthorizedExceptionFilter(),
  )
}
