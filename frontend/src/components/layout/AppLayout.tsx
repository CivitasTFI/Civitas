import React from 'react';
import Header from './Header';
import Navigation from './Navigation';
import Footer from "./Footer";

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-civitas-background">
      {/* Role: banner */}
      <Header />

      <div className="flex flex-1 w-full relative">
        {/* Role: navigation */}
        <Navigation />

        {/* Role: main */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Role: contentinfo */}
      <Footer />
    </div>
  );
};

export default AppLayout;
