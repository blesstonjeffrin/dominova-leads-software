import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { importService, type ValidatedRow } from '../services/importService'
import { useAuthStore } from '../../../stores/authStore'

export function useImportBatches() {
  return useQuery({
    queryKey: ['import-batches'],
    queryFn: () => importService.fetchImportBatches(),
  })
}

export function useExecuteImport() {
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)

  return useMutation({
    mutationFn: ({
      file,
      validatedRows,
      skipDuplicates,
      projectName,
      description,
    }: {
      file: File
      validatedRows: ValidatedRow[]
      skipDuplicates: boolean
      projectName?: string
      description?: string
    }) =>
      importService.executeImport(
        file,
        validatedRows,
        user!.id,
        skipDuplicates,
        projectName,
        description
      ),
    onSuccess: (batch) => {
      toast.success(`Imported ${batch.imported_rows} leads successfully`)
      qc.invalidateQueries({ queryKey: ['import-batches'] })
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['unallocated-leads'] })
      qc.invalidateQueries({ queryKey: ['allocation-stats'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Import failed')
    },
  })
}
