/** A user account exactly as the API sends it. The password is never included. */
export interface UserDto {
  id: string
  full_name: string
  email: string
  /** Currency code, such as "INR". */
  currency: string
}

/** A user account as the frontend uses it. */
export interface User {
  id: string
  fullName: string
  email: string
  /** Currency code, such as "INR". */
  currency: string
}

/** Body of POST /sign-up. */
export interface NewUserDto extends Omit<UserDto, 'id'> {
  password: string
}

/** Body of POST /login. */
export type CredentialsDto = Pick<NewUserDto, 'email' | 'password'>
