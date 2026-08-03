"use client";

import { useState } from "react";
import { Copy, Check, Monitor, Palette, Languages, User as UserIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useSettingsStore, type ThemeMode } from "@/store/useSettingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { LANGUAGES } from "@/lib/i18n/translations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { t, lang } = useI18n();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const user = useAuthStore((s) => s.user);

  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      toast.success(t("copied"));
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  const themeOptions: { value: ThemeMode; label: string; description: string }[] = [
    {
      value: "light",
      label: t("themeLight"),
      description: "☀️",
    },
    {
      value: "dark",
      label: t("themeDark"),
      description: "🌙",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="p-6 pb-3">
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            {t("settingsTitle")}
          </DialogTitle>
          <DialogDescription>{t("appTagline")}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="px-6 pb-6 space-y-6">
            {/* Account section */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <UserIcon className="w-4 h-4" />
                {t("account")}
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("welcome")}</span>
                  <span className="text-sm font-medium">
                    {user?.username ?? "—"}
                  </span>
                </div>
                <div className="h-px bg-border" />
                <div className="space-y-1.5">
                  <span className="text-sm text-muted-foreground">{t("accountId")}</span>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2.5 rounded-lg bg-muted font-mono text-sm break-all">
                      {user?.id ?? "—"}
                    </code>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={handleCopyId}
                      className="shrink-0"
                      aria-label={t("copyId")}
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-primary" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            {/* Appearance section */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <Monitor className="w-4 h-4" />
                {t("appearance")}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{t("theme")}</div>
                    <div className="text-xs text-muted-foreground">
                      {t("themeDescription")}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {themeOptions.map((opt) => {
                    const isActive = theme === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTheme(opt.value)}
                        className={`group relative rounded-2xl border-2 p-4 text-left transition-all ${
                          isActive
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border hover:border-primary/40 hover:bg-accent/50"
                        }`}
                      >
                        <div className="text-2xl mb-2">{opt.description}</div>
                        <div className="text-sm font-semibold">{opt.label}</div>
                        {isActive && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Language section */}
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <Languages className="w-4 h-4" />
                {t("language")}
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground mb-2">
                  {t("languageDescription")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGES.map((l) => {
                    const isActive = lang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => setLanguage(l.code)}
                        className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
                          isActive
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40 hover:bg-accent/50"
                        }`}
                      >
                        <span className="text-xl leading-none">{l.flag}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {l.nativeName}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {l.englishName}
                          </div>
                        </div>
                        {isActive && (
                          <Check className="w-4 h-4 text-primary shrink-0" strokeWidth={3} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
