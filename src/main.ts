import { NestFactory, Reflector } from '@nestjs/core'
import { AppModule } from './app.module'
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify'
import { applyGlobalConfig } from './global-config'

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true }),
  )

  const config = new DocumentBuilder()
    .setTitle('Node.js Clean Arch API')
    .setDescription(
      'Node.js Clean Arch API - NestJS, Fastify, TypeORM and Swagger',
    )
    .setVersion('1.0.0')
    .addBearerAuth({
      description: 'Send a valid JWT token to access the endpoints',
      type: 'http',
      name: 'Authorization',
      scheme: 'bearer',
      in: 'header',
    })
    .build()

  applyGlobalConfig(app)

  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('docs', app, document)

  await app.listen(3000, '0.0.0.0')
}
bootstrap()
