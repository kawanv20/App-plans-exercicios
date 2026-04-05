import { ReactNode } from "react";
import { Dumbbell, LayoutDashboard, LifeBuoy } from "lucide-react";
import { Link, useLocation } from "wouter";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/suporte", label: "Suporte", icon: LifeBuoy },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Dumbbell className="w-4.5 h-4.5 text-primary-foreground" />
            </div>
            <span className="font-display text-2xl uppercase tracking-wider text-foreground">
              Fit<span className="text-primary">Plan</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = location === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex md:hidden gap-1">
            {navItems.map(({ href, icon: Icon }) => (
              <Link key={href} href={href} className={`p-2 rounded-md transition-colors ${location === href ? "text-primary" : "text-muted-foreground"}`}>
                <Icon className="w-5 h-5" />
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-border/50 py-4 text-center text-xs text-muted-foreground">
        FitPlan &copy; {new Date().getFullYear()} — Gestao de Treinos Profissional
      </footer>
    </div>
  );
}
