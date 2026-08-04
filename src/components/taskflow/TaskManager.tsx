"use client";

import { useState, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Plus, CheckCircle2, Circle } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import {
  useTaskStore,
  type Task,
} from "@/store/useTaskStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// Stable empty array reference — used when an account has no tasks yet.
// Returning a fresh [] from the selector would create a new reference on
// every state change and trigger an infinite re-render loop.
const EMPTY_TASKS: Task[] = [];

export function TaskManager() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const ownerId = user?.id ?? "";

  // Per-account task list. Each account has its own isolated set of tasks.
  // useShallow keeps the reference stable when the underlying array hasn't
  // actually changed (avoids infinite re-render loops with empty arrays).
  const tasks = useTaskStore(
    useShallow((s) => s.tasksByOwner[ownerId] ?? EMPTY_TASKS)
  );
  const filter = useTaskStore((s) => s.filter);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const setFilter = useTaskStore((s) => s.setFilter);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const bindToAccount = useTaskStore((s) => s.bindToAccount);

  // When the active account changes (login / switch user), reset the
  // transient UI state so filters/search from the previous user don't bleed
  // into the new account's task list.
  useEffect(() => {
    if (ownerId) bindToAccount();
  }, [ownerId, bindToAccount]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Form state for add
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Form state for edit
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const filtered = tasks.filter((task) => {
    if (filter === "active" && task.completed) return false;
    if (filter === "completed" && !task.completed) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter((x) => x.completed).length,
    active: tasks.filter((x) => !x.completed).length,
  };

  const handleOpenAdd = () => {
    setTitle("");
    setDescription("");
    setShowAddForm(true);
  };

  const handleSubmitAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !ownerId) return;
    addTask(ownerId, title, description);
    setShowAddForm(false);
    toast.success(t("taskAdded"));
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  const handleSubmitEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim() || !ownerId) return;
    updateTask(ownerId, editingTask.id, editTitle, editDescription);
    setEditingTask(null);
    toast.success(t("taskUpdated"));
  };

  const handleConfirmDelete = () => {
    if (!deletingTaskId || !ownerId) return;
    deleteTask(ownerId, deletingTaskId);
    setDeletingTaskId(null);
    toast.success(t("taskDeleted"));
  };

  const filterTabs: { value: typeof filter; label: string; count: number }[] = [
    { value: "all", label: t("all"), count: stats.total },
    { value: "active", label: t("active"), count: stats.active },
    { value: "completed", label: t("completed"), count: stats.completed },
  ];

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label={t("totalTasks")} value={stats.total} variant="default" />
        <StatCard label={t("activeTasks")} value={stats.active} variant="warning" />
        <StatCard label={t("completedTasks")} value={stats.completed} variant="success" />
      </div>

      {/* Search + Add button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-11 rounded-xl flex-1"
        />
        <Button
          onClick={handleOpenAdd}
          className="h-11 rounded-xl px-5 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          {t("addTask")}
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-muted/60 w-fit">
        {filterTabs.map((tab) => {
          const isActive = filter === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={cn(
                "relative px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              <span className={cn(
                "ml-1.5 text-xs",
                isActive ? "text-primary" : "text-muted-foreground"
              )}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState message={t("noTasks")} hint={t("noTasksHint")} />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {filtered.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <TaskCard
                  task={task}
                  onToggle={() => {
                    if (ownerId) toggleTask(ownerId, task.id);
                  }}
                  onEdit={() => handleOpenEdit(task)}
                  onDelete={() => setDeletingTaskId(task.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="sm:max-w-[480px] smooth-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              {t("addTask")}
            </DialogTitle>
            <DialogDescription>{t("appTagline")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitAdd} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="add-title">{t("taskTitle")}</Label>
              <Input
                id="add-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("taskTitlePlaceholder")}
                autoFocus
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-desc">{t("taskDescription")}</Label>
              <Textarea
                id="add-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("taskDescriptionPlaceholder")}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit">
                <Plus className="w-4 h-4 mr-1.5" />
                {t("add")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog
        open={!!editingTask}
        onOpenChange={(o) => !o && setEditingTask(null)}
      >
        <DialogContent className="sm:max-w-[480px] smooth-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5 text-primary" />
              {t("editTask")}
            </DialogTitle>
            <DialogDescription>{t("appTagline")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-title">{t("taskTitle")}</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                autoFocus
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-desc">{t("taskDescription")}</Label>
              <Textarea
                id="edit-desc"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder={t("taskDescriptionPlaceholder")}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingTask(null)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit">
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                {t("save")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deletingTaskId}
        onOpenChange={(o) => !o && setDeletingTaskId(null)}
      >
        <AlertDialogContent className="smooth-modal">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTask")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("confirmDelete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("no")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              {t("yes")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({
  label,
  value,
  variant,
}: {
  label: string;
  value: number;
  variant: "default" | "warning" | "success";
}) {
  const variantClass =
    variant === "warning"
      ? "text-amber-500 dark:text-amber-400"
      : variant === "success"
      ? "text-emerald-500 dark:text-emerald-400"
      : "text-primary";
  return (
    <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4">
      <div className="text-xs text-muted-foreground mb-1 truncate">{label}</div>
      <div className={cn("text-2xl font-bold tabular-nums", variantClass)}>
        {value}
      </div>
    </div>
  );
}

function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "group flex items-start gap-3 p-4 rounded-2xl border border-border bg-card transition-all hover:shadow-md hover:border-primary/30",
        task.completed && "opacity-65"
      )}
    >
      <button
        onClick={onToggle}
        className="mt-0.5 shrink-0 transition-transform hover:scale-110 active:scale-95"
        aria-label={task.completed ? t("markIncomplete") : t("markComplete")}
      >
        {task.completed ? (
          <CheckCircle2 className="w-6 h-6 text-primary" strokeWidth={2.2} />
        ) : (
          <Circle className="w-6 h-6 text-muted-foreground hover:text-primary" strokeWidth={2} />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "font-medium leading-snug break-words",
            task.completed && "line-through text-muted-foreground"
          )}
        >
          {task.title}
        </div>
        {task.description && (
          <div
            className={cn(
              "text-sm text-muted-foreground mt-1 break-words",
              task.completed && "line-through"
            )}
          >
            {task.description}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          onClick={onEdit}
          aria-label={t("edit")}
        >
          <Pencil className="w-4 h-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onDelete}
          aria-label={t("delete")}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function EmptyState({
  message,
  hint,
}: {
  message: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border border-dashed border-border">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center mb-4"
      >
        <CheckCircle2 className="w-7 h-7 text-primary" strokeWidth={1.8} />
      </motion.div>
      <p className="font-medium text-foreground">{message}</p>
      <p className="text-sm text-muted-foreground mt-1">{hint}</p>
    </div>
  );
}
