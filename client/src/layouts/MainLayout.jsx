import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Container from '../components/Container';
import ErrorBoundary from '../components/ErrorBoundary';

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-dark-bg text-dark-text">
      <Navbar />

      <div className="flex flex-col flex-1 w-full">
        {/* Dynamic content public page frame - full width (no sidebar) */}
        <main className="flex-1 w-full p-4 md:p-8 overflow-y-auto">
          <Container size="xl">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </Container>
        </main>
      </div>

      <footer className="w-full py-8 bg-dark-bg border-t border-dark-border text-center shrink-0">
        <p className="text-xs text-dark-muted font-medium">
          © {new Date().getFullYear()} PromptHub AI • Portfolio DBMS Project. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
