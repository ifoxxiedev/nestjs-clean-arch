import { InvalidPasswordError } from '@/shared/application/errors/invalid-password.error'
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common'

import { FastifyReply } from 'fastify'

@Catch(InvalidPasswordError)
export class InvalidPasswordErrorFilter implements ExceptionFilter {
  catch(exception: InvalidPasswordError, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const response = ctx.getResponse<FastifyReply>()

    response.status(HttpStatus.NOT_ACCEPTABLE).send({
      statusCode: HttpStatus.NOT_ACCEPTABLE,
      error: 'Invalid Password',
      message: exception.message,
    })
  }
}
