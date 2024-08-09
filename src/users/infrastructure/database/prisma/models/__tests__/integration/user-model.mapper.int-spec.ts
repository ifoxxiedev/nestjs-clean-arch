import { v4 as uuid } from 'uuid'
import { UserEntity, UserProps } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { PrismaClient, User } from '@prisma/client'
import { UserModelMapper } from '../../user-model.mapper'
import { ValidationError } from '@/shared/domain/errors/validation-error'

describe('UserModelMapper integration tests', () => {
  let prismaService: PrismaClient
  let props: UserProps

  beforeAll(async () => {
    prismaService = new PrismaClient()
    await prismaService.$connect()
  })

  afterAll(async () => {
    await prismaService.$disconnect()
  })

  beforeEach(async () => {
    await prismaService.user.deleteMany()
    props = UserDataBuilder()
  })

  it('should throw error when user model is invalid', () => {
    const model: User = Object.assign({ ...props, name: null })
    expect(() => UserModelMapper.toEntity(model)).toThrow(
      new ValidationError('An entity not be loaded'),
    )
  })

  it('should convert a user model to user entity', async () => {
    const model = await prismaService.user.create({
      data: Object.assign({ ...props, id: uuid() }),
    })

    const entity = UserModelMapper.toEntity(model)

    expect(entity).toBeInstanceOf(UserEntity)
    expect(entity.id).toBeDefined()
    expect(entity.name).toBeDefined()
    expect(entity.email).toBeDefined()
    expect(entity.password).toBeDefined()
    expect(entity.createdAt).toBeDefined()
  })
})
