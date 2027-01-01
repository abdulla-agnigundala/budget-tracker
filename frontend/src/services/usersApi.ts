import type { ApiResponse } from '../types/api'
import type { CredentialsDto, NewUserDto, User, UserDto } from '../types/user'
import { baseApi } from './baseApi'

function toUser(response: ApiResponse<UserDto>): User {
  if (!response.data) throw new Error('The server did not return the account.')
  const { id, full_name, email, currency } = response.data
  return { id, fullName: full_name, email, currency }
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** POST /sign-up: creates an account. A 409 means the email already has one. */
    signUp: build.mutation<User, NewUserDto>({
      query: (user) => ({ url: '/sign-up', method: 'POST', body: user }),
      transformResponse: toUser,
    }),

    /**
     * POST /login: checks an email and password. A 401 means they don't match.
     * The API has no sessions yet, so nothing is remembered after a reload.
     */
    login: build.mutation<User, CredentialsDto>({
      query: (credentials) => ({ url: '/login', method: 'POST', body: credentials }),
      transformResponse: toUser,
    }),
  }),
})

export const { useSignUpMutation, useLoginMutation } = usersApi
