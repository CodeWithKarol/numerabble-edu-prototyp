import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // The prototype has no backend, so the error is intentionally logged locally only.
    console.error('NUMERABBLE EDU render error', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-navy p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0D1C30] p-7 shadow-elevated">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 text-gold">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-display text-xl font-semibold">Coś poszło nie tak w demonstratorze</h1>
            <p className="mt-2 text-xs leading-5 text-white/45">
              Ten błąd nie został wysłany na serwer. Odśwież stronę lub wróć do strony głównej. Dane lokalne w
              przeglądarce pozostaną bez zmian.
            </p>
            {this.state.message ? (
              <p className="mt-3 rounded border border-white/10 bg-white/[0.03] p-2 font-mono text-[9px] text-white/35">
                {this.state.message}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cyan px-4 text-xs font-semibold text-navy hover:bg-cyan-300"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                Odśwież
              </button>
              <a
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-4 text-xs font-semibold text-white/70 hover:bg-white/10"
              >
                <Home className="h-3.5 w-3.5" />
                Strona główna
              </a>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}