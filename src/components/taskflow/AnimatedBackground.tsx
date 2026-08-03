"use client";

/**
 * Animated, "alive" background.
 *
 * Renders several large blurred gradient orbs that slowly drift around
 * the viewport using pure CSS keyframe animations.
 *
 * @prop variant - "fixed" (covers viewport, used on pages) | "absolute" (covers nearest positioned ancestor, used inside dialogs/scroll containers)
 */
export function AnimatedBackground({
  variant = "fixed",
}: {
  variant?: "fixed" | "absolute";
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none ${
        variant === "fixed" ? "fixed inset-0" : "absolute inset-0"
      } overflow-hidden`}
      style={{ zIndex: 0 }}
    >
      {/* Base wash */}
      <div className="absolute inset-0 bg-background" />

      {/* Floating gradient orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      <div className="bg-orb bg-orb-4" />

      {/* Subtle grid overlay for depth */}
      <div
        className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          color: "var(--foreground)",
        }}
      />

      {/* Vignette to keep edges readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, color-mix(in oklch, var(--background) 70%, transparent) 100%)",
        }}
      />
    </div>
  );
}
