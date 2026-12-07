import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '../ui/Button'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-secondary p-4 dark:bg-surface-dark">
          <div className="max-w-md rounded-lg border border-surface-border bg-white p-6 text-center shadow-sm dark:border-surface-dark-border dark:bg-surface-dark-secondary">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-danger-50 text-danger-600 dark:bg-red-950/50 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-content-primary dark:text-content-dark-primary">
              Something went wrong
            </h2>
            <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <Button
              className="mt-4"
              size="sm"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => window.location.reload()}
            >
              Reload Application
            </Button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
