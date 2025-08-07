"use client"

import { INote } from "@/interfaces/note"
import { ColumnDef } from "@tanstack/react-table"
import dayjs from "dayjs"
import { ClipboardList } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useQueryState } from "nuqs"

export const notesColumns: ColumnDef<INote>[] = [
  {
    accessorKey: "patient",
    header: "Patient",
    cell: ({ row }) => {
      return <div>{row.original.patient?.name}</div>
    }   
  },
  {
    accessorKey: "createdAt",
    header: "Created at",
    cell: ({ row }) => {
      return <div>{dayjs(row.original.createdAt).format('MM/DD/YYYY HH:mm')}</div>
    }
  },
  {
    accessorKey: "summary",
    header: "Summary",
    cell: ({ row }) => {
      return <div>{row.original.summary.slice(0, 100)}...</div>
    }
  },
  {
    accessorKey: "actions",
    header: "",
    cell: ({ row }) => {
      const [_, setNoteDialogId] = useQueryState('note-dialog-id')

      return (
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="data-[state=open]:bg-accent"
            onClick={() => setNoteDialogId(row.original.id)}
          >
            <ClipboardList />
          </Button>
        </div>
      )
    }
  }
]