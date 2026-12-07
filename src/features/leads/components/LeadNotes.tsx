import { useState, type FormEvent } from 'react'
import { Pin, Send } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useAddLeadNote, useLeadNotes } from '../hooks/useLeads'
import { leadService } from '../services/leadService'
import { Button } from '../../../components/ui/Button'
import { cn, formatDateTime } from '../../../lib/utils'

export function LeadNotes({ leadId }: { leadId: string }) {
  const qc = useQueryClient()
  const { data: notes = [], isLoading } = useLeadNotes(leadId)
  const addNoteMutation = useAddLeadNote(leadId)
  const [content, setContent] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    await addNoteMutation.mutateAsync(content.trim())
    setContent('')
  }

  const handleTogglePin = async (noteId: string, isPinned: boolean) => {
    await leadService.togglePinNote(noteId, isPinned)
    qc.invalidateQueries({ queryKey: ['lead-notes', leadId] })
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Record client discussion details, callback requests, or requirements..."
          className="w-full rounded-md border border-surface-border bg-white p-3 text-sm text-content-primary placeholder:text-content-tertiary focus:border-accent-500 focus:ring-2 focus:ring-accent-500/15 dark:border-surface-dark-border dark:bg-surface-dark-secondary dark:text-content-dark-primary"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            loading={addNoteMutation.isPending}
            disabled={!content.trim()}
            icon={<Send className="h-3.5 w-3.5" />}
          >
            Add Note
          </Button>
        </div>
      </form>

      <div className="space-y-2.5">
        {isLoading ? (
          <p className="text-xs text-content-secondary">Loading notes...</p>
        ) : notes.length === 0 ? (
          <p className="text-xs text-content-secondary dark:text-content-dark-secondary">
            No discussion notes recorded yet.
          </p>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className={cn(
                'rounded-md border p-3 text-sm',
                note.is_pinned
                  ? 'border-accent-200 bg-accent-50/40 dark:border-accent-900/50 dark:bg-accent-950/20'
                  : 'border-surface-border bg-surface-secondary/40 dark:border-surface-dark-border dark:bg-surface-dark-tertiary/40'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="whitespace-pre-wrap text-xs text-content-primary dark:text-content-dark-primary">
                  {note.content}
                </p>
                <button
                  type="button"
                  onClick={() => handleTogglePin(note.id, note.is_pinned)}
                  className={cn(
                    'rounded p-1 transition-colors',
                    note.is_pinned
                      ? 'text-accent-600'
                      : 'text-content-tertiary hover:text-content-primary'
                  )}
                  title={note.is_pinned ? 'Unpin note' : 'Pin note'}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-2xs text-content-tertiary dark:text-content-dark-tertiary">
                <span>{note.employee?.profile?.full_name || 'Employee'}</span>
                <span>{formatDateTime(note.created_at)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
