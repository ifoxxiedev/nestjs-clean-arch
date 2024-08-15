import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { FastifyRequest } from 'fastify'
import { AuthService } from './auth.service'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  private extractTokenDromHeader(request: FastifyRequest): string {
    const authorization = request.headers.authorization
    const [type, token] = authorization?.split(' ') || []

    return type === 'Bearer' ? token : undefined
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>()
    const token = this.extractTokenDromHeader(request)

    if (!token) {
      throw new UnauthorizedException()
    }

    try {
      const data = await this.authService.verify(token)
      request['user'] = data

      return true
    } catch (err) {
      throw new UnauthorizedException()
    }
  }
}
