// components/ui/audio-upload.tsx
'use client'

import { useCallback, useState } from 'react'
import { Upload, Music, X, Play, Pause } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

interface AudioUploadProps {
  value?: File
  onChange?: (file: File | undefined) => void
  accept?: string
  maxSize?: number // em MB
  className?: string
  error?: string
}

export function AudioUpload({ 
  value, 
  onChange, 
  accept = "audio/*",
  maxSize = 25,
  className,
  error
}: AudioUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)

  const handleFileSelect = useCallback((file: File) => {
    if (file.size > maxSize * 1024 * 1024) {
      alert(`File size must be less than ${maxSize}MB`)
      return
    }
    
    onChange?.(file)
    
    // Criar URL para preview
    if (audio) {
      audio.pause()
      URL.revokeObjectURL(audio.src)
    }
    
    const audioElement = new Audio(URL.createObjectURL(file))
    audioElement.onended = () => setIsPlaying(false)
    setAudio(audioElement)
  }, [onChange, maxSize, audio])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    const audioFile = files.find(file => file.type.startsWith('audio/'))
    
    if (audioFile) {
      handleFileSelect(audioFile)
    }
  }, [handleFileSelect])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const togglePlayback = () => {
    if (!audio) return
    
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play()
      setIsPlaying(true)
    }
  }

  const removeFile = () => {
    onChange?.(undefined)
    if (audio) {
      audio.pause()
      URL.revokeObjectURL(audio.src)
      setAudio(null)
    }
    setIsPlaying(false)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className={cn("space-y-2", className)}>
      {!value ? (
        <div
          className={cn(
            "relative border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer",
            "hover:bg-muted/50 focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
            isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25",
            error && "border-destructive bg-destructive/5"
          )}
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragOver(true)
          }}
          onDragLeave={() => setIsDragOver(false)}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          
          <div className="flex flex-col items-center text-center">
            <div className={cn(
              "mx-auto h-12 w-12 rounded-full flex items-center justify-center mb-4",
              isDragOver ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}>
              <Upload className="h-6 w-6" />
            </div>
            
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {isDragOver ? "Drop your audio file here" : "Click to upload or drag and drop"}
              </p>
              <p className="text-xs text-muted-foreground">
                Supports MP3, WAV, M4A (max {maxSize}MB)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border rounded-lg p-4 bg-card">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Music className="h-5 w-5 text-primary" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {value.name}
              </p>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <span>{formatFileSize(value.size)}</span>
                {audio && (
                  <>
                    <span>•</span>
                    <span>{formatDuration(audio.duration || 0)}</span>
                  </>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              {audio && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={togglePlayback}
                  className="cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              )}
              
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={removeFile}
                className="cursor-pointer hover:bg-destructive/10 text-destructive hover:text-destructive transition-colors"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}