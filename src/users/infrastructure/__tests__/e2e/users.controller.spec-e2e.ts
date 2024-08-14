import { NestApplication } from '@nestjs/core'
import { Test, TestingModule } from '@nestjs/testing'

describe('UsersController e2e tests', () => {
  let module: TestingModule
  let app: NestApplication

  beforeEach(async () => {
    module = await Test.createTestingModule({}).compile()
  })
})
