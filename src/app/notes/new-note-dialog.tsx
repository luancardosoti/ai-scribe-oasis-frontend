import * as z from "zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { patientsService } from "@/services/patients-service";
import { AudioUpload } from "@/components/audio-upload";
import { notesService } from "@/services/notes-service";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  patientId: z.string(),
  audio: z.any().refine((file) => file && file.size > 0, {
    message: "Audio is required",
  }),
})

type NoteFormSchema = z.infer<typeof formSchema> 

export function NewNoteDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient()
  
  const { data } = useQuery({
    queryKey: ['patients'],
    queryFn: async () => {
      const { patients } = await patientsService.listMany({
        page: 1,
        limit: 999, 
      })

      return patients.map((patient) => ({
        label: patient.name,
        value: patient.id,
      }))
    }
  })

  const form = useForm<NoteFormSchema>({
    resolver: zodResolver(formSchema),
  })

  const { mutate: createNote, isPending } = useMutation({
    mutationFn: (values: NoteFormSchema) => notesService.create({
      audioFile: values.audio,
      patientId: values.patientId,    
    }),
    onSuccess: () => {
      toast.success("Note created!", {
        description: `The note was created successfully.`,
      })
      setOpen(false)
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
    onError: (error: unknown) => {
      toast.error("Error creating note!", {
        description: error instanceof Error ? error.message : "An unknown error occurred",
      })
    }
  })

  useEffect(() => {
    if (open) form.reset({})
  }, [open, form])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button title="New note" type="button" className="ml-auto">New note</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New note</DialogTitle>
          <DialogDescription>Create a new note here.</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(() => createNote(form.getValues()))} className="flex flex-col gap-4">
          <Form {...form}>

          <FormField
            control={form.control}
            name="patientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Patient</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a patient" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {data?.map((patient) => (
                      <SelectItem key={patient.value} value={patient.value}>
                        {patient.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="audio"
            render={({ field: { value, onChange } }) => (
              <FormItem>
                <FormLabel>Audio File</FormLabel>
                <FormControl>
                  <AudioUpload
                    value={value}
                    onChange={onChange}
                    accept="audio/*"
                    maxSize={25}
                    className="w-full"
                    error={form.formState.errors.audio?.message as string}
                  />
                </FormControl>
                <FormDescription>
                  Upload an audio file to transcribe. Supported formats: MP3, WAV, M4A (max 25MB)
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />



          <div className="mt-8 w-full flex justify-end gap-2">
            <DialogTrigger asChild>
              <Button variant="ghost" type="button">Back</Button>
            </DialogTrigger>

            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : "Create note"}
            </Button> 
            </div>
          </Form>
        </form>
      </DialogContent>
    </Dialog> 
  )
}