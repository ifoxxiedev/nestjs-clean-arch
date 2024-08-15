import { v4 as uuid } from 'uuid'
import { UserOutput } from '@/users/application/dtos/user-output'
import { UsersController } from '../../users.controller'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { SignInUseCase } from '@/users/application/usercases/signin.usecase'
import { SignUpDto } from '../../dtos/sign-up.dto'
import { SignUpUseCase } from '@/users/application/usercases/signup.usecase'
import { SignInDto } from '../../dtos/sign-in.dto'
import { UpdateUserUseCase } from '@/users/application/usercases/update-user.usecase'
import { UpdateUserDto } from '../../dtos/update-user.dto'
import { UpdatePasswordUseCase } from '@/users/application/usercases/update-password.usecase'
import { UpdatePasswordDto } from '../../dtos/update-password.dto'
import { GetUserUseCase } from '@/users/application/usercases/get-user.usecase'
import { ListUsersUseCase } from '@/users/application/usercases/list-users.usecase'
import { UserPresenter } from '../../presenters/user.presenter'
import { UserCollectionPresenter } from '../../presenters/user-collection.presenter'
import { access } from 'fs'

describe('UsersController unit tests', () => {
  let sut: UsersController
  let id: string
  let props: UserOutput

  beforeEach(async () => {
    sut = new UsersController()
    id = uuid()
    props = { id, ...UserDataBuilder() } as UserOutput
  })

  it('should be defined', () => {
    expect(sut).toBeDefined()
  })

  it('should sign up a user', async () => {
    const output: SignUpUseCase.Output = props

    const input: SignUpDto = {
      name: props.name,
      email: props.email,
      password: props.password,
    }

    const mockSignUpUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    }

    sut['signUpUseCase'] = mockSignUpUseCase as any

    const user = await sut.signUp(input)
    expect(user).toStrictEqual(new UserPresenter(props))
    expect(mockSignUpUseCase.execute).toHaveBeenLastCalledWith(input)
  })

  it('should authenticate a user', async () => {
    const output = { accessToken: 'token' }

    const input: SignInDto = {
      email: props.email,
      password: props.password,
    }

    const mockSignInUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    }

    const mockAuthService = {
      generateJwt: jest.fn().mockResolvedValue(output),
    }

    sut['signInUseCase'] = mockSignInUseCase as any
    sut['authService'] = mockAuthService as any

    const result = await sut.signIn(input)
    expect(result).toStrictEqual(output)
  })

  it('should update a user', async () => {
    const output: UpdateUserUseCase.Output = props

    const input: UpdateUserDto = {
      name: props.name,
    }

    const mockUpdateUserUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    }

    sut['updateUserUseCase'] = mockUpdateUserUseCase as any

    const user = await sut.update(props.id, input)
    expect(user).toStrictEqual(new UserPresenter(props))
    expect(mockUpdateUserUseCase.execute).toHaveBeenLastCalledWith({
      id,
      ...input,
    })
  })

  it('should update password', async () => {
    const output: UpdatePasswordUseCase.Output = props

    const input: UpdatePasswordDto = {
      oldPassword: props.password,
      password: 'new_password',
    }

    const mockUpdatePasswordUseCase = {
      execute: jest
        .fn()
        .mockResolvedValue({ ...output, password: input.password }),
    }

    sut['updatePasswordUseCase'] = mockUpdatePasswordUseCase as any

    const user = await sut.updatePassword(props.id, input)
    expect(user).toStrictEqual(new UserPresenter(props))

    expect(mockUpdatePasswordUseCase.execute).toHaveBeenLastCalledWith({
      id,
      ...input,
    })
  })

  it('should remove an user', async () => {
    const mockDeleteUserUseCase = {
      execute: jest.fn().mockResolvedValue(undefined),
    }

    sut['deleteUseCase'] = mockDeleteUserUseCase as any

    await sut.remove(props.id)

    expect(mockDeleteUserUseCase.execute).toHaveBeenLastCalledWith({
      id,
    })
  })

  it('should find a user by id', async () => {
    const output: GetUserUseCase.Output = props

    const mockGetUserUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    }

    sut['getUserUseCase'] = mockGetUserUseCase as any

    const user = await sut.findOne(props.id)
    expect(user).toStrictEqual(new UserPresenter(props))

    expect(mockGetUserUseCase.execute).toHaveBeenLastCalledWith({
      id,
    })
  })

  it('should search users', async () => {
    const output: ListUsersUseCase.Output = {
      items: [props],
      currentPage: 1,
      lastPage: 1,
      perPage: 10,
      total: 1,
    }

    const input: ListUsersUseCase.Input = {
      page: 1,
      filter: '',
      perPage: 10,
      sort: 'name',
      sortDir: 'asc',
    }

    const mockListUsersUseCase = {
      execute: jest.fn().mockResolvedValue(output),
    }

    sut['listUsersUseCase'] = mockListUsersUseCase as any

    const result = await sut.search(input)

    expect(result).toBeInstanceOf(UserCollectionPresenter)

    expect(result).toEqual(
      new UserCollectionPresenter({
        currentPage: 1,
        lastPage: 1,
        perPage: 10,
        total: 1,
        items: [props],
      }),
    )

    expect(mockListUsersUseCase.execute).toHaveBeenLastCalledWith(input)
  })
})
