import React, { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center bg-dark-bg text-dark-text">
          <div className="max-w-md w-full bg-dark-card border border-dark-border rounded-2xl p-8 shadow-2xl">
            <span className="text-4xl">⚠️</span>
            <h2 className="text-xl font-bold mt-4 mb-2 text-gray-100">Something went wrong</h2>
            <p className="text-sm text-dark-muted mb-6">
              An unexpected error occurred in this view. Please try reloading or navigating back.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-sm font-semibold rounded-xl transition duration-200"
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
