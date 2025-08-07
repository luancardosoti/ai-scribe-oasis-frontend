'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useQueryState } from "nuqs"
import { useQuery } from "@tanstack/react-query"
import { notesService } from "@/services/notes-service"
import dayjs from "dayjs"
import { User, Calendar, Hash, Clock, Info } from "lucide-react"
import { Button } from "@/components/ui/button"

export function NoteDetailsDialog() {
  const [noteDialogId, setNoteDialogId] = useQueryState('note-dialog-id')
  const noteDialogIsOpen = !!noteDialogId

  const { data } = useQuery({
    queryKey: ['notes', noteDialogId],
    queryFn: () => notesService.findById(noteDialogId as string),
    enabled: !!noteDialogId
  })

  const note = data?.note

  const oasisLabels = {
    m1800: "M1800 - Grooming",
    m1810: "M1810 - Current Ability to Dress Upper Body", 
    m1820: "M1820 - Current Ability to Dress Lower Body",
    m1830: "M1830 - Bathing",
    m1840: "M1840 - Toilet Transferring",
    m1850: "M1850 - Transferring",
    m1860: "M1860 - Ambulation/Locomotion"
  }

  const allDescriptions: Record<string, Record<number, string>> = {
    m1800: {
      0: "Able to groom self unaided, with or without the use of assistive devices or adapted methods.",
      1: "Grooming utensils must be placed within reach before able to complete grooming activities.",
      2: "Someone must assist the patient to groom self.",
      3: "Patient depends entirely upon someone else for grooming needs."
    },
    m1810: {
      0: "Able to get clothes out of closets and drawers, put them on and remove them from the upper body without assistance.",
      1: "Able to dress upper body without assistance if clothing is laid out or handed to the patient.",
      2: "Someone must help the patient put on upper body clothing.",
      3: "Patient depends entirely upon another person to dress the upper body."
    },
    m1820: {
      0: "Able to obtain, put on, and remove clothing and shoes without assistance.",
      1: "Able to dress lower body without assistance if clothing and shoes are laid out or handed to the patient.",
      2: "Someone must help the patient put on undergarments, slacks, socks or nylons, and shoes.",
      3: "Patient depends entirely upon another person to dress lower body."
    },
    m1830: {
      0: "Able to bathe self in shower or tub independently, including getting in and out of tub/shower.",
      1: "With the use of devices, is able to bathe self in shower or tub independently, including getting in and out of the tub/shower.",
      2: "Able to bathe in shower or tub with the intermittent assistance of another person: a. for intermittent supervision or encouragement or reminders, OR b. to get in and out of the shower or tub, OR c. for washing difficult to reach areas.",
      3: "Able to participate in bathing self in shower or tub, but requires presence of another person throughout the bath for assistance or supervision.",
      4: "Unable to use the shower or tub, but able to bathe self independently with or without the use of devices at the sink, in chair, or on commode.",
      5: "Unable to use the shower or tub, but able to participate in bathing self in bed, at the sink, in bedside chair, or on commode, with the assistance or supervision of another person.",
      6: "Unable to participate effectively in bathing and is bathed totally by another person."
    },
    m1840: {
      0: "Able to get to and from the toilet and transfer independently with or without a device.",
      1: "When reminded, assisted, or supervised by another person, able to get to and from the toilet and transfer.",
      2: "Unable to get to and from the toilet but is able to use a bedside commode (with or without assistance).",
      3: "Unable to get to and from the toilet or bedside commode but is able to use a bedpan/urinal independently.",
      4: "Is totally dependent in toileting."
    },
    m1850: {
      0: "Able to independently transfer.",
      1: "Able to transfer with minimal human assistance or with use of an assistive device.",
      2: "Able to bear weight and pivot during the transfer process but unable to transfer self.",
      3: "Unable to transfer self and is unable to bear weight or pivot when transferred by another person.",
      4: "Bedfast, unable to transfer but is able to turn and position self in bed.",
      5: "Bedfast, unable to transfer and is unable to turn and position self."
    },
    m1860: {
      0: "Able to independently walk on even and uneven surfaces and negotiate stairs with or without railings (specifically: needs no human assistance or assistive device).",
      1: "With the use of a one-handed device (for example, cane, single crutch, hemi-walker), able to independently walk on even and uneven surfaces and negotiate stairs with or without railings.",
      2: "Requires use of a two-handed device (for example, walker or crutches) to walk alone on a level surface and/or requires human supervision or assistance to negotiate stairs or steps or uneven surfaces.",
      3: "Able to walk only with the supervision or assistance of another person at all times.",
      4: "Chairfast, unable to ambulate but is able to wheel self independently.",
      5: "Chairfast, unable to ambulate and is unable to wheel self.",
      6: "Bedfast, unable to ambulate or be up in a chair."
    }
  }

  const getOasisDescription = (code: string, value: number): string => {
    return allDescriptions[code]?.[value] || `Value: ${value}`
  }

  const getMaxValue = (code: string): number => {
    return code === 'm1830' || code === 'm1860' ? 6 : code === 'm1840' || code === 'm1850' ? 5 : 4
  }

  const getTooltipContent = (code: string): React.ReactNode => {
    const descriptions = allDescriptions[code]
    if (!descriptions) return null

    return (
      <div className="space-y-2">
        <h4 className="font-semibold text-sm mb-3 whitespace-nowrap">
          {oasisLabels[code as keyof typeof oasisLabels]} - All Possible Codes:
        </h4>
        <div className="space-y-2">
          {Object.entries(descriptions).map(([code, description]) => (
            <div key={code} className="flex gap-2">
              <Badge 
                variant="secondary" 
                className={`${getCodeColor(Number(code), getMaxValue(code))} size-6 rounded-sm`}
              >
                {code} 
              </Badge>
              <span className="text-xs leading-relaxed">{description}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const getCodeColor = (value: number, maxValue: number): string => {
    const percentage = value / maxValue
    if (percentage <= 0.3) return "bg-green-100 text-green-800"
    if (percentage <= 0.6) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  return (
    <Dialog open={noteDialogIsOpen} onOpenChange={() => setNoteDialogId(null)}>
      <DialogContent className="sm:max-w-[90vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Note Details
          </DialogTitle>
          <DialogDescription>
            Created on {dayjs(note?.createdAt).format('MMMM DD, YYYY at HH:mm')}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <NoteBlock title="Patient Information" icon={<User className="h-4 w-4" />}>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <User className="h-8 w-8 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-blue-900">{note?.patient?.name}</h3>
                    <p className="text-xs text-blue-700">Patient</p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Age</p>
                      <p className="text-sm font-medium">
                        {dayjs().diff(dayjs(note?.patient?.dateOfBirth), 'years')} years old
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Date of Birth</p>
                      <p className="text-sm font-medium">
                        {dayjs(note?.patient?.dateOfBirth).format('MMMM DD, YYYY')}
                      </p>
                    </div>
                  </div>
                  
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Note Details
                  </h4>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p><strong>Created:</strong> {dayjs(note?.createdAt).format('MM/DD/YYYY HH:mm')}</p>
                    <p><strong>Updated:</strong> {dayjs(note?.updatedAt).format('MM/DD/YYYY HH:mm')}</p>
                    {note?.audioFilePath && (
                      <p><strong>Audio File:</strong> {note.audioFilePath.split('/').pop()}</p>
                    )}
                  </div>
                </div>
              </div>
            </NoteBlock>
          </div>

          <div className="lg:col-span-2 space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            <NoteBlock title="Patient Interaction Transcription" icon={<User className="h-4 w-4" />}>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                  {note?.transcription}
                </p>
              </div>
            </NoteBlock>

            <NoteBlock title="Clinical Summary" icon={<Hash className="h-4 w-4" />}>
              <div className="prose prose-sm max-w-none">
                <p className="text-sm leading-relaxed text-gray-700">
                  {note?.summary}
                </p>
              </div>
            </NoteBlock>

            <NoteBlock title="OASIS Section G - Functional Status" icon={<Badge className="h-4 w-4" />}>
              <div className="space-y-4">
                {note?.oasisSectionG && Object.entries(note.oasisSectionG).map(([key, value]) => {
                  const maxValue = getMaxValue(key)
                  
                  return (
                    <div key={key} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        
                        <div className="flex items-center gap-1">
                          <h4 className="font-medium text-sm">
                            {oasisLabels[key as keyof typeof oasisLabels]}
                          </h4>
                          
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Info className="h-4 w-4" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-min min-w-[40vw]">
                              {getTooltipContent(key)}
                            </PopoverContent>
                          </Popover>
                        </div>

                        <Badge 
                          variant="secondary" 
                          className={`${getCodeColor(value as number, maxValue)}`}
                        >
                          Code: {value} 
                        </Badge>
                      </div>
                      
                      <p className="text-xs text-gray-600">
                        {getOasisDescription(key, value as number)}
                      </p>
                    </div>
                  )
                })}
              </div>
            </NoteBlock>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function NoteBlock({ 
  title, 
  children, 
  icon 
}: { 
  title: string
  children: React.ReactNode
  icon?: React.ReactNode 
}) {
  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
      <div className="bg-gray-50 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  )
}