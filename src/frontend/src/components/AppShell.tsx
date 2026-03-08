import { Button } from "@/components/ui/button";
import { Home, LogOut, Shield, ShoppingBag, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

interface AppShellProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function AppShell({ children, currentPage, onNavigate }: AppShellProps) {
  const { clear, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();

  const navItems: {
    page: Page;
    icon: typeof Home;
    label: string;
    ocid: string;
  }[] = [
    { page: "home", icon: Home, label: "Home", ocid: "nav.home.link" },
    {
      page: "store",
      icon: ShoppingBag,
      label: "Store",
      ocid: "nav.store.link",
    },
    {
      page: "dashboard",
      icon: User,
      label: "Orders",
      ocid: "nav.dashboard.link",
    },
    ...(isAdmin
      ? [
          {
            page: "admin" as Page,
            icon: Shield,
            label: "Admin",
            ocid: "nav.admin.link",
          },
        ]
      : []),
  ];

  // Show store nav for home page (they're the same when authenticated)
  const activeNavPage =
    currentPage === "product" || currentPage === "checkout"
      ? "store"
      : currentPage === "home"
        ? "store"
        : currentPage;

  return (
    <div className="min-h-screen mesh-bg flex flex-col items-center">
      <div className="w-full max-w-phone relative flex flex-col min-h-screen">
        {/* Top navigation bar */}
        <header
          className="glass sticky top-0 z-40 flex items-center justify-between px-5 pt-safe"
          style={{
            paddingBottom: "12px",
            paddingTop: "max(env(safe-area-inset-top), 12px)",
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate("store")}
            className="flex items-center gap-2"
          >
            <img
              src="/assets/generated/logo-transparent.dim_200x200.png"
              alt="PhoneSub"
              className="w-8 h-8 object-contain rounded-lg"
            />
            <span className="font-display font-bold text-lg text-gradient">
              PhoneSub
            </span>
          </button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            disabled={isLoggingIn}
            data-ocid="auth.logout.button"
            className="text-muted-foreground hover:text-foreground h-9 px-3 gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Sign out</span>
          </Button>
        </header>

        {/* Main content */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ paddingBottom: "calc(var(--tab-height) + 8px)" }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom tab bar */}
        <nav
          className="glass fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-phone z-40 border-t border-border/50"
          style={{
            paddingBottom: "max(env(safe-area-inset-bottom), 12px)",
            paddingTop: "8px",
            height: "var(--tab-height)",
          }}
        >
          <div className="flex items-start justify-around px-4">
            {navItems.map(({ page, icon: Icon, label, ocid }) => {
              const isActive = activeNavPage === page;
              return (
                <button
                  key={page}
                  type="button"
                  data-ocid={ocid}
                  onClick={() => onNavigate(page)}
                  className="press-scale flex flex-col items-center gap-1 min-w-[56px] py-1 relative"
                >
                  <motion.div
                    animate={{ scale: isActive ? 1.1 : 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 25,
                    }}
                    className={`w-10 h-8 rounded-xl flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  <span
                    className={`text-[10px] font-medium transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
