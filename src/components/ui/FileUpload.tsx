import { useCallback, useState } from 'react'
import { useDropzone, type Accept } from 'react-dropzone'
import { FileSpreadsheet, Upload, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface FileUploadProps {
  onFileSelect: (file: File | null) => void
  accept?: Accept
  maxSize?: number
  label?: string
  helpText?: string
  selectedFile?: File | null
}

export function FileUpload({
  onFileSelect,
  accept = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    'application/vnd.ms-excel': ['.xls'],
    'text/csv': ['.csv'],
  },
  maxSize = 15 * 1024 * 1024,
  label,
  helpText = 'Supports .xlsx, .xls, and .csv up to 15 MB',
  selectedFile: controlledFile,
}: FileUploadProps) {
  const [internalFile, setInternalFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const file = controlledFile !== undefined ? controlledFile : internalFile

  const onDrop = useCallback(
    (accepted: File[], rejected: unknown[]) => {
      setError(null)
      if (rejected.length > 0) {
        setError('Invalid file format or size exceeds limit.')
        return
      }
      if (accepted[0]) {
        setInternalFile(accepted[0])
        onFileSelect(accepted[0])
      }
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
  })

  const clearFile = () => {
    setInternalFile(null)
    setError(null)
    onFileSelect(null)
  }

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-content-primary dark:text-content-dark-primary">
          {label}
        </label>
      )}
      {file ? (
        <div className="flex items-center justify-between rounded-lg border border-surface-border bg-surface-secondary/50 p-3 dark:border-surface-dark-border dark:bg-surface-dark-tertiary/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-content-primary dark:text-content-dark-primary">
                {file.name}
              </p>
              <p className="text-xs text-content-secondary dark:text-content-dark-secondary">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearFile}
            className="rounded-md p-1 text-content-tertiary hover:bg-zinc-200 hover:text-content-primary dark:hover:bg-zinc-700"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors',
            isDragActive
              ? 'border-accent-500 bg-accent-50/50 dark:bg-accent-950/20'
              : 'border-surface-border hover:border-zinc-300 dark:border-surface-dark-border dark:hover:border-zinc-700'
          )}
        >
          <input {...getInputProps()} />
          <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-surface-tertiary text-content-secondary dark:bg-surface-dark-tertiary dark:text-content-dark-secondary">
            <Upload className="h-4 w-4" />
          </div>
          <p className="text-sm font-medium text-content-primary dark:text-content-dark-primary">
            {isDragActive ? 'Drop the file here' : 'Drag & drop file, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
            {helpText}
          </p>
        </div>
      )}
      {error && <p className="text-xs text-danger-600">{error}</p>}
    </div>
  )
}
