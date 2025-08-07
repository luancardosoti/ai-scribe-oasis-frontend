'use client'
import { useQuery } from "@tanstack/react-query";
import { notesService } from "@/services/notes-service";
import { DataTable } from "@/components/data-table";
import { notesColumns } from "./notes/notes-columns";
import { NewNoteDialog } from "./notes/new-note-dialog";
import { NoteDetailsDialog } from "./notes/note-details-dialog";

export default function Home() {
  const { data } = useQuery({
    queryKey: ['notes'],
    queryFn: () => notesService.listMany({
      page: 1,
      limit: 9999999, 
    })
  })

  return (
    <div className="container mx-auto mt-10">
      <h2 className="text-2xl font-bold">Notes List</h2>

      <div className="mt-4 flex flex-col gap-4">
        <div className="flex gap-2 items-center justify-between">
          <NewNoteDialog />
        </div>

        <DataTable columns={notesColumns} data={data?.notes ?? []} />

        <NoteDetailsDialog /> 
      </div>
    </div>
  );
}
