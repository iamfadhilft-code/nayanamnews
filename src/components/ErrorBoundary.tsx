import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let display = error.message || 'Something went wrong.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        display = parsed.error;
      }
    } catch {
      // Non-JSON error message
    }
    return { hasError: true, message: display };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6FA] px-4 py-12 text-center">
          <div className="w-full max-w-md rounded-sm border border-navy/15 bg-white p-8 shadow-sm">
            <h1 className="headline text-2xl font-bold text-navy">Unable to load page</h1>
            <p className="mt-2 text-sm text-ink/65">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 h-10 rounded-sm bg-navy px-5 text-xs font-semibold text-gold hover:bg-navy-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
