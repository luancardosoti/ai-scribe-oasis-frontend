import { IPatient } from "./patient"

export interface INote {
  id: string
  patientId: string
  audioFilePath: string
  transcription: string
  summary: string
  oasisSectionG: {
    m1800: number
    m1810: number
    m1820: number
    m1830: number
    m1840: number
    m1850: number
    m1860: number
  }
  createdAt: string
  updatedAt: string
  patient?: IPatient
}