import { ReactNode } from "react";
import { Dumbbell } from "lucide-react";
import { Link } from "wouter";

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2 font-display text-2xl uppercase tracking-wider text-foreground">
            <Dumbbell className="w-6 h-6 text-primary" />
            Fit<span className="text-primary">Plan</span>
          </Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
