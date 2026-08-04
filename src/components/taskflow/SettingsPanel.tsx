"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  Monitor,
  Palette,
  Languages,
  User as UserIcon,
  Sun,
  Moon,
  X,
  Hash,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { useSettingsStore, type ThemeMode } from "@/store/useSettingsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { LANGUAGES } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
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

  const themeOptions: {
    value: ThemeMode;
    label: string;
    icon: typeof Sun;
  }[] = [
    { value: "light", label: t("themeLight"), icon: Sun },
    { value: "dark", label: t("themeDark"), icon: Moon },
  ];

  return (
    <>
      {/* Backdrop overlay (only on small screens to focus attention) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed inset-0 bg-black/40 z-30 lg:hidden ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Settings sidebar — slides in from the right */}
      <motion.aside
        initial={false}
        animate={{
          width: open ? "min(92vw, 420px)" : 0,
          opacity: open ? 1 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="shrink-0 h-full overflow-hidden z-40 bg-background/95 backdrop-blur-xl border-l border-border/60"
        aria-hidden={!open}
      >
        <div className="h-full w-[min(92vw,420px)] flex flex-col">
          {/* Panel header */}
          <header className="shrink-0 px-5 py-4 border-b border-border/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-bold truncate">
                  {t("settingsTitle")}
                </h2>
                <p className="text-xs text-muted-foreground truncate">
                  {t("appTagline")}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-xl shrink-0"
              aria-label={t("close")}
            >
              <X className="w-5 h-5" />
            </Button>
          </header>

          {/* Scrollable content */}
          <main className="flex-1 overflow-y-auto scrollbar-none px-5 py-5 space-y-6">
            {/* Account section */}
            <section className="space-y-3">
              <SectionHeader icon={UserIcon} label={t("account")} />
              <div className="rounded-2xl border border-border bg-card/80 backdrop-blur p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    {t("welcome")}
                  </span>
                  <span className="text-sm font-semibold truncate">
                    {user?.username ?? "—"}
                  </span>
                </div>
                <div className="h-px bg-border" />
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Hash className="w-3.5 h-3.5" />
                    {t("accountId")}
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2.5 rounded-lg bg-muted font-mono text-xs break-all">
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
              <SectionHeader icon={Monitor} label={t("appearance")} />
              <div className="rounded-2xl border border-border bg-card/80 backdrop-blur p-4 space-y-4">
                <div>
                  <div className="text-sm font-semibold">{t("theme")}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {t("themeDescription")}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {themeOptions.map((opt) => {
                    const Icon = opt.icon;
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
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 bg-primary/10 text-primary">
                          <Icon className="w-4.5 h-4.5" strokeWidth={2.2} />
                        </div>
                        <div className="text-sm font-semibold">
                          {opt.label}
                        </div>
                        {isActive && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <Check
                              className="w-3 h-3 text-primary-foreground"
                              strokeWidth={3}
                            />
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
              <SectionHeader icon={Languages} label={t("language")} />
              <div className="rounded-2xl border border-border bg-card/80 backdrop-blur p-4 space-y-3">
                <div className="text-xs text-muted-foreground">
                  {t("languageDescription")}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {LANGUAGES.map((l) => {
                    const isActive = lang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => setLanguage(l.code)}
                        className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-all ${
                          isActive
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40 hover:bg-accent/50"
                        }`}
                      >
                        <span
                          className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold tracking-wider ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {l.shortCode}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">
                            {l.nativeName}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {l.englishName}
                          </div>
                        </div>
                        {isActive && (
                          <Check
                            className="w-4 h-4 text-primary shrink-0"
                            strokeWidth={3}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </main>
        </div>
      </motion.aside>
    </>
  );
}

function SectionHeader({
  icon: Icon,
  label,
}: {
  icon: typeof UserIcon;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
      <Icon className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}
