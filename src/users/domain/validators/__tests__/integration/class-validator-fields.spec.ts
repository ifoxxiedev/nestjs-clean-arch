import { MaxLength, IsString, IsNumber, IsNotEmpty } from 'class-validator'
import { ClassValidatorFields } from '../../class-validator-fields'

class StubRules {
  @MaxLength(255)
  @IsString()
  @IsNotEmpty()
  name: string

  @IsNumber()
  @IsNotEmpty()
  price: number

  constructor(name: string, price: number) {
    this.name = name
    this.price = price
  }
}

class StubClassValidatorFields extends ClassValidatorFields<StubRules> {
  validate(data: StubRules): boolean {
    return super.validate(data)
  }
}

describe('ClassValidatorFields integration tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should validate data with errors', () => {
    const expectedErrors = {
      name: ['name should not be empty'],
      price: [
        'price should not be empty',
        'price must be a number conforming to the specified constraints',
      ],
    }

    const stubRules = new StubRules('', undefined)
    const sut = new StubClassValidatorFields()

    const result = sut.validate(stubRules)

    expect(result).toBeFalsy()
    expect(sut.errors).toStrictEqual(expectedErrors)
  })

  it('should validate data without errors', () => {
    const stubRules = new StubRules('Name', 10)
    const sut = new StubClassValidatorFields()

    const result = sut.validate(stubRules)

    expect(result).toBeTruthy()
    expect(sut.errors).toStrictEqual(null)
    expect(sut.validatedData).toStrictEqual(stubRules)
  })
})
