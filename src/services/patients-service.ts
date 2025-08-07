import { IGetAPIQueries } from '@/interfaces/api'
import { IPatient } from '@/interfaces/patient'
import { api } from '@/lib/axios'

interface IGetPatientsResponse {
  patients: IPatient[]
  count: number
}

export const patientsService = {
  async listMany({ limit, page, query }: IGetAPIQueries): Promise<IGetPatientsResponse> {
    let path = "/patients"

    if (limit) path += `?pageSize=${limit}`
    if (page) path += `&pageIndex=${page-1}`
    if (query) path += `&query=${query}`

    const data = await api.get<IGetPatientsResponse>(path)

    return data.data
  },
}