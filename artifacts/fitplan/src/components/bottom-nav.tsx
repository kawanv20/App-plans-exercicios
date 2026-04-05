import { useLocation } from "wouter";
import { Home, Dumbbell, BarChart2, User } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", icon: Home, path: (id: number) => `/perfil/${id}` },
  { label: "Treino", icon: Dumbbell, path: (id: number) => `/perfil/${id}/treino` },
  { label: "Progresso", icon: BarChart2, path: (id: number) => `/perfil/${id}/progresso` },
];

export default function BottomNav({ perfilId }: { perfilId: number }) {
  const [location, setLocation] = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: "rgba(7,11,20,0.9)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        paddingBottom: "max(12px, env(safe-area-inset-bottom, 12px))",
      }}
    >
      <div className="flex items-center justify-around px-4 pt-2 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const target = path(perfilId);
          const isActive = location === target;
          return (
            <button
              key={label}
              onClick={() => setLocation(target)}
              className="flex flex-col items-center gap-1 px-5 py-1 rounded-2xl transition-all"
              style={{ color: isActive ? "#60a5fa" : "rgba(255,255,255,0.3)" }}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {isActive && (
                  <span
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                    style={{ background: "#3b82f6", boxShadow: "0 0 6px rgba(59,130,246,0.8)" }}
                  />
                )}
              </div>
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
