import { UserDataBuilder } from '@/users/domain/testing/helpers/user-data-builder'
import { WrapperDataInterceptor } from '../../wrapper-data.interceptor'
import { of } from 'rxjs'

describe('WrapperDataInterceptor unit tests', () => {
  let interceptor: WrapperDataInterceptor

  beforeEach(() => {
    interceptor = new WrapperDataInterceptor()
  })

  it('should be defined', () => {
    expect(interceptor).toBeDefined()
  })

  it('should wrap body with data', async () => {
    const props = UserDataBuilder()

    const obs$ = await interceptor.intercept({} as any, {
      handle: () => of(props),
    })

    obs$.subscribe({
      next: value => {
        expect(value).toEqual({ data: props })
      },
    })
  })

  it("should'nt wrap when meta key is present", async () => {
    const props = { data: [], meta: { 1: 'foo' } }

    const obs$ = await interceptor.intercept({} as any, {
      handle: () => of(props),
    })

    obs$.subscribe({
      next: value => {
        expect(value.meta).toBeDefined()
        expect(value.data).toBeDefined()
        expect(value).toStrictEqual(props)
      },
    })
  })

  it("should'nt wrap when accessToken key is present", async () => {
    const props = { accessToken: 'fake token' }

    const obs$ = await interceptor.intercept({} as any, {
      handle: () => of(props),
    })

    obs$.subscribe({
      next: value => {
        expect(value.accessToken).toBeDefined()
      },
    })
  })
})
