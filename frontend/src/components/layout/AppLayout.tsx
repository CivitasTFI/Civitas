import type { ReactNode } from "react";
import Footer from "./Footer";
import Header from "./Header";
import Navigation from "./Navigation";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <Header />
      <div className="app-content">
        <Navigation />
        <main className="app-main">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
