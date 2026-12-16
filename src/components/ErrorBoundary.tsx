import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado ao carregar o aplicativo.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDF5F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[20px] border border-rose-200 p-6 space-y-4">
            <h1 className="font-display text-lg font-bold text-slate-900">
              Algo interrompeu a sincronização
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Não se preocupe — seus dados locais continuam salvos. Recarregue a página para tentar
              novamente.
            </p>
            <p className="text-xs text-slate-400 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              Recarregar aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
