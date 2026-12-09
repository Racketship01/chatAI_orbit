declare module '#auth-utils' {
  interface User {
    email: string
    displayName?: string
  }
  interface SecureSessionData {
    owner: string
  }
}
export {}
