import { IGetAPIQueries } from '@/interfaces/api'
import { INote } from '@/interfaces/note'
import { api } from '@/lib/axios'

interface ICreateNoteRequest {
  patientId: string
  audioFile: string
}

interface IGetNotesResponse {
  notes: INote[]
  count: number
}

interface IFindByIdResponse {
  note: INote
}

export const notesService = {
  async listMany({ limit, page, query }: IGetAPIQueries): Promise<IGetNotesResponse> {
    let path = "/notes"

    if (limit) path += `?pageSize=${limit}`
    if (page) path += `&pageIndex=${page-1}`
    if (query) path += `&query=${query}`

    const data = await api.get<IGetNotesResponse>(path)

    return data.data
  },
  async findById(id: string): Promise<IFindByIdResponse> {
    const data = await api.get<IFindByIdResponse>(`/notes/${id}`)

    return data.data
  },
  async create(body: ICreateNoteRequest): Promise<void> {
    const formData = new FormData();
    formData.append("patientId", body.patientId)
    formData.append("file", body.audioFile)

    await api.post<INote>('/notes', formData)
  }
}