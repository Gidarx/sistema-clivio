import { Component, type ErrorInfo, type PropsWithChildren, type ReactNode } from 'react';

type ErrorBoundaryProps = PropsWithChildren<{
  fallback?: ReactNode;
}>;

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare state: Readonly<ErrorBoundaryState>;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-6 rounded-[32px] border border-[var(--color-danger-border)] bg-[linear-gradient(135deg,rgba(255,245,242,1),rgba(255,255,255,1))] p-10">
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-semibold text-[var(--color-ink)]">Algo deu errado</h2>
            <p className="max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
              Um erro inesperado impediu a renderização desta seção. Tente recarregar a página.
            </p>
            {this.state.error?.message && (
              <p className="mt-3 rounded-2xl border border-[var(--color-border-soft)] bg-white/80 px-4 py-3 text-left text-xs text-[var(--color-text-muted)]">
                {this.state.error.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-white transition hover:bg-black"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
