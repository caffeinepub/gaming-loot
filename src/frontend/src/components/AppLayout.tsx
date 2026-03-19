import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  Coins,
  Gamepad2,
  Gift,
  LayoutDashboard,
  ListTodo,
  User,
} from "lucide-react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetProfile } from "../hooks/useQueries";

export default function AppLayout() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data: profile } = useGetProfile();

  useEffect(() => {
    if (!identity) {
      navigate({ to: "/login" });
    }
  }, [identity, navigate]);

  useEffect(() => {
    if (identity && profile === null) {
      navigate({ to: "/register" });
    }
  }, [identity, profile, navigate]);

  const navItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Home" },
    { to: "/tasks", icon: ListTodo, label: "Tasks" },
    { to: "/games", icon: Gamepad2, label: "Games" },
    { to: "/redeem", icon: Gift, label: "Redeem" },
    { to: "/profile", icon: User, label: "Profile" },
  ];

  if (!identity) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col max-w-md mx-auto relative">
      {/* Top header */}
      <header className="sticky top-0 z-40 bg-card/90 nav-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/gaming-loot-logo-transparent.dim_200x200.png"
            alt="Gaming Loot"
            className="w-8 h-8 object-contain"
          />
          <span className="font-display font-bold text-lg text-foreground tracking-wider">
            GAMING LOOT
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-secondary rounded-full px-3 py-1.5">
          <Coins className="w-4 h-4 text-coin" />
          <span
            className="font-bold text-sm text-coin"
            data-ocid="header.coin_balance"
          >
            {profile ? Number(profile.coins).toLocaleString() : "0"}
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-card/95 nav-blur border-t border-border">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`nav.${item.label.toLowerCase()}_link`}
              >
                <item.icon
                  className={`w-5 h-5 ${isActive ? "text-primary" : ""}`}
                />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
