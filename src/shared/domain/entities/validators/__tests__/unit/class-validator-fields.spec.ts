import * as libClassValidator from 'class-validator'
import { ClassValidatorFields } from '../../class-validator-fields'

class StubClassValidatorFields extends ClassValidatorFields<{
  field: string
}> {}

describe('ClassValidatorFields', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should init properties with null', () => {
    const sut = new StubClassValidatorFields()
    expect(sut.errors).toBeNull()
    expect(sut.validatedData).toBeNull()
  })

  it('should validate data with errors', () => {
    const expectedErrors = {
      field: ['field should not be empty'],
    }

    const data = {
      field: '',
    }

    const spyValidateSync = jest
      .spyOn(libClassValidator, 'validateSync')
      .mockReturnValue([
        {
          property: 'field',
          constraints: {
            isNotEmpty: 'field should not be empty',
          },
        },
      ])

    const sut = new StubClassValidatorFields()
    const valid = sut.validate(data)

    expect(valid).toBeFalsy()
    expect(spyValidateSync).toHaveBeenCalledTimes(1)
    expect(spyValidateSync).toHaveBeenCalledWith(data)
    expect(sut.validatedData).toBeNull()
    expect(sut.errors).toStrictEqual(expectedErrors)
  })

  it('should validate data without errors', () => {
    const data = { field: 'field' }

    const spyValidateSync = jest
      .spyOn(libClassValidator, 'validateSync')
      .mockReturnValue([])

    const sut = new StubClassValidatorFields()
    const valid = sut.validate(data)

    expect(valid).toBeTruthy()
    expect(spyValidateSync).toHaveBeenCalledTimes(1)
    expect(spyValidateSync).toHaveBeenCalledWith(data)
    expect(sut.validatedData).toStrictEqual(data)
    expect(sut.errors).toBeNull()
  })
})
