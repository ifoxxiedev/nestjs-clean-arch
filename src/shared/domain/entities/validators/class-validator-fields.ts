import {
  FieldsError,
  ValidatorFieldsInterface,
} from './validator-fields.interface'

import { validateSync } from 'class-validator'

export abstract class ClassValidatorFields<T extends Record<string, any>>
  implements ValidatorFieldsInterface<T>
{
  errors: FieldsError = null
  validatedData: T = null

  validate(data: T): boolean {
    const errors = validateSync(data)

    if (!errors.length) {
      this.validatedData = data
      return true
    }

    this.errors = {}
    for (const error of errors) {
      const field = error.property
      if (!this.errors[field]) this.errors[field] = []

      this.errors[field].push(...Object.values(error.constraints))
    }

    return false
  }
}
