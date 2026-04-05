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
    <div className="min-h-[100dvh] flex flex-col mesh-bg">
      <header className="sticky top-0 z-50 border-b border-white/[0.06]" style={{ background: "rgba(11,13,20,0.85)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #ff6b00 0%, #ff9a00 100%)", boxShadow: "0 0 20px rgba(255,107,0,0.4), 0 4px 12px rgba(255,107,0,0.2)" }}
            >
              <Dumbbell className="w-5 h-5 text-white relative z-10" />
            </div>
            <span className="font-display text-2xl font-bold uppercase tracking-widest text-white">
              Fit<span style={{ color: "#ff6b00" }}>Plan</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = location === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "text-orange-400"
                      : "text-white/50 hover:text-white/90"
                  }`}
                  style={isActive ? {
                    background: "rgba(255,107,0,0.12)",
                    boxShadow: "inset 0 0 0 1px rgba(255,107,0,0.2)"
                  } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex md:hidden gap-1">
            {navItems.map(({ href, icon: Icon }) => {
              const isActive = location === href;
              return (
                <Link key={href} href={href} className={`p-2.5 rounded-lg transition-colors ${isActive ? "text-orange-400" : "text-white/40 hover:text-white/80"}`}>
                  <Icon className="w-5 h-5" />
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-white/[0.05] py-5 text-center">
        <span className="text-xs text-white/20 tracking-widest uppercase">FitPlan &copy; {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
