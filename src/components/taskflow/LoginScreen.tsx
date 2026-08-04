"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Loader2,
  LogIn,
  Hash,
  ArrowRight,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useI18n } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { AnimatedBackground } from "./AnimatedBackground";

export function LoginScreen() {
  const { t } = useI18n();
  const login = useAuthStore((s) => s.login);
  const loginById = useAuthStore((s) => s.loginById);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Login-by-ID dialog state
  const [showIdDialog, setShowIdDialog] = useState(false);
  const [accountId, setAccountId] = useState("");
  const [idLoading, setIdLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error(t("username") + " / " + t("password"));
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const user = login(username);
      setLoading(false);
      toast.success(`${t("welcome")}, ${user.username}!`);
    }, 700);
  };

  const handleOpenIdDialog = () => {
    setAccountId("");
    setShowIdDialog(true);
  };

  const handleSubmitId = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = accountId.trim();
    if (trimmed.length < 4) {
      toast.error(t("invalidId"));
      return;
    }
    setIdLoading(true);
    setTimeout(() => {
      const user = loginById(trimmed);
      setIdLoading(false);
      setShowIdDialog(false);
      toast.success(`${t("welcome")}, ${user.username}!`);
    }, 600);
  };

  return (
    <div className="h-full w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 relative">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-card border border-border/60 shadow-2xl shadow-primary/10 rounded-3xl p-8 sm:p-10">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
              className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30 mb-4"
            >
              <CheckCircle2 className="w-9 h-9 text-primary-foreground" strokeWidth={2.5} />
            </motion.div>
            <h1 className="text-3xl font-bold tracking-tight gradient-text">
              {t("appName")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              {t("appTagline")}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                {t("username")}
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("usernamePlaceholder")}
                autoComplete="off"
                required
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                {t("password")}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("passwordPlaceholder")}
                autoComplete="off"
                required
                className="h-12 rounded-xl"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl text-base font-semibold shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40 hover:scale-[1.01] active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {t("signingIn")}
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  {t("signIn")}
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              {t("or")}
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Login by ID button */}
          <Button
            type="button"
            variant="outline"
            onClick={handleOpenIdDialog}
            className="w-full h-12 rounded-xl text-base font-medium border-2 hover:bg-accent transition-all"
          >
            <Hash className="w-5 h-5 mr-2" />
            {t("loginById")}
          </Button>
        </div>
      </motion.div>

      {/* Login-by-ID dialog */}
      <Dialog open={showIdDialog} onOpenChange={setShowIdDialog}>
        <DialogContent className="sm:max-w-[460px] smooth-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" />
              {t("loginByIdTitle")}
            </DialogTitle>
            <DialogDescription>{t("loginByIdSubtitle")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitId} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="account-id">{t("enterAccountId")}</Label>
              <Input
                id="account-id"
                type="text"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                placeholder={t("accountIdPlaceholder")}
                autoFocus
                className="font-mono uppercase"
                required
              />
            </div>
            <div className="p-3 rounded-xl bg-accent/50 border border-accent/80 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t("loginByIdHint")}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowIdDialog(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={idLoading}>
                {idLoading ? (
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4 mr-1.5" />
                )}
                {t("signIn")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
