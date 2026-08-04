"use client";

import { motion } from "framer-motion";
import { LogOut, Settings, Sun, Moon, CheckCircle2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useAuthStore } from "@/store/useAuthStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AppHeaderProps {
  settingsOpen: boolean;
  onToggleSettings: () => void;
}

export function AppHeader({ settingsOpen, onToggleSettings }: AppHeaderProps) {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);

  const initials = (user?.username ?? "U")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="px-4 sm:px-8 py-3 bg-background/80 backdrop-blur-lg border-b border-border/60">
      <div className="w-full flex items-center justify-between gap-3">
        {/* Left: brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/30 shrink-0">
            <CheckCircle2
              className="w-5 h-5 text-primary-foreground"
              strokeWidth={2.5}
            />
          </div>
          <div className="hidden sm:block min-w-0">
            <div className="font-bold leading-tight truncate">
              {t("appName")}
            </div>
            <div className="text-xs text-muted-foreground leading-tight truncate">
              {t("appTagline")}
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {/* Account ID badge */}
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="secondary"
                  className="hidden md:inline-flex font-mono text-xs px-3 py-1.5 cursor-default max-w-[280px] truncate"
                >
                  <span className="text-muted-foreground mr-1.5">ID:</span>
                  <span className="truncate">{user?.id}</span>
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-mono text-xs">{user?.id}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Avatar + ID (mobile compact) */}
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">{initials}</span>
            </div>
          </div>

          {/* Theme toggle */}
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="rounded-xl"
                  aria-label={t("theme")}
                >
                  <motion.span
                    key={theme}
                    initial={{ rotate: -30, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    {theme === "dark" ? (
                      <Sun className="w-5 h-5" />
                    ) : (
                      <Moon className="w-5 h-5" />
                    )}
                  </motion.span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {theme === "dark" ? t("themeLight") : t("themeDark")}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Settings toggle — icon swaps between Settings and X */}
          <Button
            variant={settingsOpen ? "default" : "ghost"}
            size="icon"
            onClick={onToggleSettings}
            className="rounded-xl"
            aria-label={t("settings")}
          >
            <motion.span
              key={settingsOpen ? "open" : "closed"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {settingsOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Settings className="w-5 h-5" />
              )}
            </motion.span>
          </Button>

          {/* Logout */}
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label={t("logout")}
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
