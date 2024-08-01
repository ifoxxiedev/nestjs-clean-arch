export type FieldsError = {
  [field: string]: string[]
}

export interface ValidatorFieldsInterface<T extends Record<string, any>> {
  errors: FieldsError
  validatedData: T
  validate(data: any): boolean
}
