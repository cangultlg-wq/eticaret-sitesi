import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import {
  Home,
  ShoppingCart,
  Package,
  BookOpen,
  CreditCard,
  History,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Sparkles,
  Settings,
  Send,
} from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Link } from "wouter";

const menuItems = [
  { icon: Home, label: "Home", path: "/home" },
  { icon: ShoppingCart, label: "Shop", path: "/products" },
  { icon: ShoppingCart, label: "My Cart", path: "/cart" },
  { icon: Package, label: "My Orders", path: "/orders" },
  { icon: BookOpen, label: "Instructions", path: "/instructions" },
  { icon: CreditCard, label: "Add Credit", path: "/payment-request" },
  { icon: History, label: "Load History", path: "/loading-history" },
  { icon: TrendingUp, label: "Financial History", path: "/financial-history" },
];

export default function UserSidebar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    window.location.href = "/auth";
  };

  const sidebarContent = (
    <>
      {/* Sidebar Header */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/home">
          <div className="flex items-center gap-2 cursor-pointer mb-4">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-sidebar-foreground">
              JNZ PANEL
            </span>
          </div>
        </Link>
        <div className="bg-sidebar-accent/10 rounded-lg p-3">
          <p className="text-xs text-sidebar-foreground/70 mb-1">User</p>
          <p className="font-semibold text-sidebar-foreground truncate">
            {user?.name || "User"}
          </p>
          <p className="text-xs text-sidebar-foreground/60 truncate">
            {user?.email || ""}
          </p>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <button
                onClick={() => setIsMobileOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/20"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        {user?.role === "admin" && (
          <Link href="/admin">
            <Button
              variant="default"
              className="w-full justify-start"
              onClick={() => setIsMobileOpen(false)}
            >
              <Settings className="mr-2 h-5 w-5" />
              Admin Panel
            </Button>
          </Link>
        )}
        <a
          href="https://t.me/tolgacangul"
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20"
          >
            <Send className="mr-2 h-5 w-5" />
            Telegram
          </Button>
        </a>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/20"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-5 w-5" />
          Sign Out
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border fixed left-0 top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border p-4 flex items-center justify-between">
        <Link href="/home">
          <div className="flex items-center gap-2 cursor-pointer">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-bold text-foreground">JNZ PANEL</span>
          </div>
        </Link>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 hover:bg-accent rounded-lg"
        >
          {isMobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile Sidebar */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setIsMobileOpen(false)}>
          <aside className="flex flex-col w-64 bg-sidebar text-sidebar-foreground h-screen">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
