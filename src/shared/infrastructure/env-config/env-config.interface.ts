export interface EnvConfig {
  /**
   * The port where the application will run
   */
  getAppPort(): number

  /**
   * The environment where the application will run
   */
  getNodeEnv(): string

  getDatabaseUrl(): string

  getJwtSecret(): string

  getJwtExpiresInSeconds(): number
}
