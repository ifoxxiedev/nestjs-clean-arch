import { UserDataBuilderWithId } from '@/users/domain/testing/helpers/user-data-builder'
import { UserPresenter } from '../user.presenter'
import { UserOutput } from '@/users/application/dtos/user-output'
import { instanceToPlain } from 'class-transformer'

describe('User presenter unit tests', () => {
  let props: UserOutput
  let sut: UserPresenter

  beforeEach(() => {
    props = UserDataBuilderWithId() as UserOutput
    sut = new UserPresenter(props)
  })

  it('should return a user presenter', () => {
    expect(sut.id).toEqual(props.id)
    expect(sut.name).toEqual(props.name)
    expect(sut.email).toEqual(props.email)
    expect(sut.createdAt).toEqual(props.createdAt)
  })

  it('should transform to presenter', () => {
    const output = instanceToPlain(sut)

    expect(output).toStrictEqual({
      id: props.id,
      name: props.name,
      email: props.email,
      createdAt: props.createdAt.toISOString(),
    })
  })
})
