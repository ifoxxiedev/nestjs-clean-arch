import { FieldsError } from '../entities/validators/validator-fields.interface'

export class ValidationError extends Error {}

export class EntityValidationError extends ValidationError {
  constructor(public errors: FieldsError) {
    super('Entity validation Error')
    this.name = EntityValidationError.name
  }
}
