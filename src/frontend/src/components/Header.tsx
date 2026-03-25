import { Zap } from "lucide-react";
import type { Tab } from "../App";

interface HeaderProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const NAV_ITEMS: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "history", label: "History" },
  { id: "monthly", label: "Monthly" },
  { id: "vehicles", label: "Vehicles" },
];

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground tracking-tight">
              FuelMate
            </span>
          </div>

          {/* Nav — scrollable on mobile */}
          <nav
            className="flex items-center gap-0.5 overflow-x-auto scrollbar-none flex-1 justify-end sm:justify-center sm:flex-none"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-ocid={`nav.${item.id}.tab` as any}
                onClick={() => onTabChange(item.id)}
                className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? "text-primary border-b-2 border-primary bg-primary/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* User */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">SK</span>
            </div>
            <span className="text-sm font-medium text-foreground">
              My Account
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
