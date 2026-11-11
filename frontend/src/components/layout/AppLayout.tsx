import React from 'react';
import Header from './Header';
import Navigation from './Navigation';
import Footer from "./Footer";

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-civitas-background flex flex-col font-sans overflow-x-hidden">
      {/* Role: banner */}
      <Header />

      <div className="flex flex-1 w-full relative">
        {/* Role: navigation */}
        <Navigation />

        {/* Role: main */}
        <main className="flex-1 p-6 min-w-0 bg-civitas-background transition-all duration-300">
          {children}
        </main>
      </div>

      {/* Role: contentinfo */}
      <Footer />
    </div>
  );
};

export default AppLayout;