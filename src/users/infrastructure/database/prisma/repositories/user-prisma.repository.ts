import { NotFoundError } from '@/shared/domain/errors/not-found-error'
import { PrismaService } from '@/shared/infrastructure/database/prisma/prisma.service'
import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserRepository } from '@/users/domain/repositories/user-repository.interface'
import { UserModelMapper } from '../models/user-model.mapper'
import { SortDirection } from '@/shared/domain/repositories/searchable-repository-contracts'
import { ConflictError } from '@/shared/domain/errors/conflict-error'

export class UserPrismaRepository
  implements UserRepository.RepositoryInterface
{
  constructor(private readonly prismaService: PrismaService) {}

  sortableFields: string[] = ['name', 'createdAt']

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
    const user = await this.prismaService.user.findUnique({
      where: {
        email,
      },
    })

    if (user) {
      throw new ConflictError(`Email address already exists`)
    }
  }

  async search(
    searchParams: UserRepository.SearchParams,
  ): Promise<UserRepository.SearchResult> {
    const { page, perPage, filter, sort, sortDir } = searchParams

    const where = filter
      ? {
          name: {
            contains: filter,
            mode: 'insensitive',
          },
        }
      : (undefined as any)

    const total = await this.prismaService.user.count({ where })

    const query = {
      where,
      orderBy: this.sortableFields.includes(sort)
        ? {
            [sort]: sortDir,
          }
        : {
            createdAt: 'desc' as SortDirection,
          },
      skip: page && page > 0 ? (page - 1) * perPage : 0,
      take: perPage ?? 15,
    } as any

    const users = await this.prismaService.user.findMany(query)

    return new UserRepository.SearchResult({
      total,
      currentPage: page ? page : 1,
      perPage: perPage ?? 15,
      filter,
      sort,
      sortDir,
      items: users.map(user => UserModelMapper.toEntity(user)),
    })
  }

  async insert(data: UserEntity): Promise<void> {
    await this.prismaService.user.create({
      data: UserModelMapper.toPersistence(data),
    })
  }

  findById(id: string): Promise<UserEntity> {
    return this._get(id)
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await this.prismaService.user.findMany()
    return users.map(user => UserModelMapper.toEntity(user))
  }

  async update(data: UserEntity): Promise<void> {
    await this._get(data.id)
    await this.prismaService.user.update({
      where: {
        id: data.id,
      },
      data: UserModelMapper.toPersistence(data),
    })
  }

  async deleteById(id: string): Promise<void> {
    await this._get(id)
    await this.prismaService.user.delete({
      where: {
        id: id,
      },
    })
  }
}
