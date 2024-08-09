import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserModelMapper } from '../models/user-model.mapper'

export class UserPrismaRepository
  implements UserRepository.RepositoryInterface
{
  constructor(private readonly prismaService: PrismaService) {}

  sortableFields: string[]

  async _get(id: string): Promise<UserEntity> {
    try {
      const user = await this.prismaService.user.findUnique({
        where: {
          id,
        },
      })

      return UserModelMapper.toEntity(user)
    } catch (err) {
      throw new NotFoundError(`User not found using ID ${id}`)
    }
  }

  async findByEmail(email: string): Promise<UserEntity> {
    try {
      const user = await this.prismaService.user.findUnique({
        where: {
          email,
        },
      })

      return UserModelMapper.toEntity(user)
    } catch (err) {
      throw new NotFoundError(`User not found using email ${email}`)
    }
  }

  async emailExists(email: string): Promise<void> {
    const user = await this.prismaService.user.findFirst({
      where: {
        email,
      },
    })

    if (user) {
      throw new Error(`Email ${email} already exists`)
    }
  }

  search: (
    query: UserRepository.SearchParams,
  ) => Promise<UserRepository.SearchResult>

  insert(data: UserEntity): Promise<void> {
    throw new Error('Method not implemented.')
  }
  findById(id: string): Promise<UserEntity> {
    return this._get(id)
  }
  findAll(): Promise<UserEntity[]> {
    throw new Error('Method not implemented.')
  }
  update(data: UserEntity): Promise<void> {
    throw new Error('Method not implemented.')
  }
  deleteById(id: string): Promise<void> {
    throw new Error('Method not implemented.')
  }
}
