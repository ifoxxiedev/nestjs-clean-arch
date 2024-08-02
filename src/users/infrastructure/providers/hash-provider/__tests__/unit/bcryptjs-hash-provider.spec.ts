import { BcryptjsHashProvider } from '../../bcryptjs-hash-provider'

describe('BcryptjsHashProvider unit tests', () => {
  let sut: BcryptjsHashProvider

  beforeEach(() => {
    sut = new BcryptjsHashProvider()
  })

  it('should return a hash text', async () => {
    const plainText = 'any_value'
    const hash = await sut.generateHash(plainText)

    expect(hash).toBeDefined()
  })

  it('should return false when comparable hash is invalid', async () => {
    const plainText = 'fake'
    const hashText = await sut.generateHash('any_value')
    const hash = await sut.compareHash(plainText, hashText)

    expect(hash).toBeFalsy()
  })

  it('should return false when comparable hash is valid', async () => {
    const plainText = 'any_value'
    const hashText = await sut.generateHash(plainText)
    const hash = await sut.compareHash(plainText, hashText)

    expect(hash).toBeTruthy()
  })
})
