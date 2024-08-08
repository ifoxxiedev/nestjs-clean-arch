export const injectDependency = (
  clazz: new (...args: any) => void,
  inject: string[],
) => ({
  provide: clazz,
  inject: inject,
  useFactory: (...args: any[]) => {
    return new clazz(...args)
  },
})
