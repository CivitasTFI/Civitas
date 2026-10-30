import type { ReactNode } from "react";
import Footer from "./Footer";
import Header from "./Header";
import Navigation from "./Navigation";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f7fa] leading-normal text-[#172b3a] [font-family:system-ui,sans-serif]">
      <Header />
      <div className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-[240px_minmax(0,1fr)] [@media(width<=760px)]:grid-cols-[minmax(0,1fr)] [@media(width<=760px)]:grid-rows-[auto_1fr]">
        <Navigation />
        <main className="min-w-0 px-6 py-8 [&_h1]:mt-0 [&_h1]:text-[2em] [&_h1]:leading-[1.2] [&_h1]:font-bold [@media(width<=600px)]:px-4 [@media(width<=600px)]:py-6">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
