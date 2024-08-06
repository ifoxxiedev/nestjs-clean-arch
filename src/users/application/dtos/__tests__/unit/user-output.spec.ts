import { UserEntity } from '@/users/domain/entities/user.entity'
import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import e from 'express'
import { UserOutputMapper } from '../../user-output'

describe('UserOutput unit tests', () => {
  it('should convert user entity in an output', () => {
    // Arrange
    const userEntity = new UserEntity(UserDataBuilder())
    const spy = jest.spyOn(userEntity, 'toJSON')

    const sut = UserOutputMapper.toOutput(userEntity)

    expect(spy).toHaveBeenCalled()
    expect(sut).toEqual(userEntity.toJSON())
  })
})
