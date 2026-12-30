import type { ApiResponse } from '../types/api'
import type { Category, CategoryDto, NewCategoryDto } from '../types/category'
import { API_TAGS, baseApi } from './baseApi'

const CATEGORIES_LIST_TAG = { type: API_TAGS.category, id: 'LIST' } as const
// Transactions and budgets store a category's name, so a rename changes them too
const TRANSACTIONS_LIST_TAG = { type: API_TAGS.transaction, id: 'LIST' } as const
const BUDGETS_LIST_TAG = { type: API_TAGS.budget, id: 'LIST' } as const

function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name, type: dto.type, color: dto.color }
}

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /categories: every saved category, oldest first. */
    getCategories: build.query<Category[], void>({
      query: () => '/categories',
      transformResponse: (response: ApiResponse<CategoryDto[]>) => (response.data ?? []).map(toCategory),
      providesTags: (categories = []) => [
        ...categories.map(({ id }) => ({ type: API_TAGS.category, id })),
        CATEGORIES_LIST_TAG,
      ],
    }),

    /** POST /category: saves a new category and refetches the list. A 409 means one with that name exists. */
    createCategory: build.mutation<Category, NewCategoryDto>({
      query: (category) => ({ url: '/category', method: 'POST', body: category }),
      transformResponse: (response: ApiResponse<CategoryDto>) => {
        if (!response.data) throw new Error('The server did not return the saved category.')
        return toCategory(response.data)
      },
      invalidatesTags: [CATEGORIES_LIST_TAG],
    }),

    /**
     * PUT /category/{id}: saves a category's name, type and colour. All three are sent, since the API
     * would reset a left-out type or colour to its default. A 409 means another category has the name.
     * The API also renames the category on its transactions and budgets, so those are refetched.
     */
    updateCategory: build.mutation<Category, Category>({
      query: ({ id, name, type, color }) => ({ url: `/category/${id}`, method: 'PUT', body: { name, type, color } }),
      transformResponse: (response: ApiResponse<CategoryDto>) => {
        if (!response.data) throw new Error('The server did not return the saved category.')
        return toCategory(response.data)
      },
      invalidatesTags: (_category, _error, { id }) => [
        { type: API_TAGS.category, id },
        CATEGORIES_LIST_TAG,
        TRANSACTIONS_LIST_TAG,
        BUDGETS_LIST_TAG,
      ],
    }),

    /** DELETE /category/{id}: removes a category. A 409 means a budget or a transaction still uses it. */
    deleteCategory: build.mutation<void, string>({
      query: (id) => ({ url: `/category/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [{ type: API_TAGS.category, id }, CATEGORIES_LIST_TAG],
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi
