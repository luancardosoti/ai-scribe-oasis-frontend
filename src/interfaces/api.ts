export interface IGetAPIQueries {
  page?: number
  limit?: number
  query?: string
  sort?: {
    orderDesc: boolean
    sortField: string
  } | null
  // order?: string
}