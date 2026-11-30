import { useEffect, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import type { TierId } from "@/config/businessRules";
import { TierBadge, rewardLabel } from "./AchievementBadge";
import { monthName, useMilestones } from "./MilestoneCollection";
import { haptic } from "@/lib/device";
import { cn } from "@/lib/utils";

/** Background tint per tier, taken from each badge's own metal / enamel colours. */
export const TIER_TINT: Record<
  TierId,
  { top: string; bottom: string; glow: string; ink: string; bar: string }
> = {
  bronze: {
    top: "#FBE6D6",
    bottom: "#FFF8F2",
    glow: "rgba(226,140,80,0.55)",
    ink: "#7A3A16",
    bar: "#C8693A",
  },
  silver: {
    top: "#E2EAFA",
    bottom: "#F6F9FE",
    glow: "rgba(92,134,230,0.45)",
    ink: "#1E3A80",
    bar: "#4A7FE6",
  },
  gold: {
    top: "#FCEFC4",
    bottom: "#FFFBEC",
    glow: "rgba(238,190,60,0.6)",
    ink: "#6E4A05",
    bar: "#1E9A63",
  },
  platinum: {
    top: "#E7E4F5",
    bottom: "#F8F7FC",
    glow: "rgba(150,140,210,0.55)",
    ink: "#2E2B4F",
    bar: "#5B5590",
  },
};

/** The tier to feature by default: the one you're working towards (or Platinum once everything is earned). */
export function useDefaultTier(): TierId {
  const { ms, statuses } = useMilestones();
  const i = statuses.findIndex((s) => s !== "earned");
  return ms[i === -1 ? ms.length - 1 : i].id;
}

const STATUS_COPY = {
  earned: "Earned",
  pending: "In progress",
  locked: "Locked",
} as const;

/**
 * Milestones hero: the badge is the centrepiece. A large featured badge floats on a glow in its own colour,
 * with progress and reward below, and a shelf of all four badges to switch between (the background tint follows).
 */
export function MilestoneHero({
  tier,
  onTier,
  lead,
  compact = false,
}: {
  tier: TierId;
  onTier: (t: TierId) => void;
  /** Content shown first on the tint (the landing page puts the value proposition here). */
  lead?: ReactNode;
  /** Smaller badge so value proposition + milestones fit the first fold. */
  compact?: boolean;
}) {
  const { ms, count, inProgress, statuses, earned } = useMilestones();
  const reduce = useReducedMotion();
  const idx = ms.findIndex((m) => m.id === tier);
  const m = ms[idx];
  const status = statuses[idx];
  const tint = TIER_TINT[tier];
  const remaining = Math.max(0, m.target - count);
  const pct = Math.min(1, count / m.target);
  const isTop = idx === ms.length - 1;
  // Zero-badge state: nothing earned or in progress yet, and the first badge is featured.
  const zero = earned === 0 && inProgress === 0 && idx === 0;

  // Tap the big badge: it spins like a collectible.
  const spin = useMotionValue(0);
  const [spins, setSpins] = useState(0);
  useEffect(() => {
    if (!spins) return;
    const c = animate(
      spin,
      spins * 360,
      reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 12 },
    );
    return () => c.stop();
  }, [spins, spin, reduce]);

  const caption =
    status === "earned"
      ? `You earned ${m.label} in ${monthName()}.`
      : status === "pending"
        ? `${inProgress} ${inProgress === 1 ? "friend is" : "friends are"} on the way to ${m.label}.`
        : `${remaining} more successful ${remaining === 1 ? "referral" : "referrals"} to unlock ${m.label}.`;

  return (
    <motion.section
      className="relative overflow-hidden px-5 pb-6 pt-3"
      animate={{
        background: `linear-gradient(180deg, ${tint.top} 0%, ${tint.bottom} 78%, #FFFFFF 100%)`,
      }}
      transition={{ duration: reduce ? 0 : 0.5 }}
      aria-label="Your milestones"
      data-testid="milestones-first"
      data-tier={tier}
    >
      {lead && (
        <>
          <div className="relative">{lead}</div>
          {/* Links the money promise to the badges below */}
          <p
            className="relative mx-auto mt-4 flex max-w-[320px] items-center gap-2 text-[10px] font-bold uppercase leading-[14px] tracking-[0.8px]"
            style={{ color: tint.ink }}
            data-testid="value-link"
          >
            <span className="h-px min-w-4 flex-1" style={{ background: tint.bar, opacity: 0.35 }} aria-hidden />
            Every referral moves you up a badge
            <span className="h-px min-w-4 flex-1" style={{ background: tint.bar, opacity: 0.35 }} aria-hidden />
          </p>
        </>
      )}

      {/* Featured badge */}
      <div className={cn("relative flex items-center justify-center", compact ? "h-[164px]" : "h-[208px]")}>
        <motion.span
          aria-hidden
          className={cn("absolute rounded-full blur-[30px]", compact ? "size-[180px]" : "size-[220px]")}
          animate={{
            background: `radial-gradient(circle, ${tint.glow} 0%, rgba(255,255,255,0) 70%)`,
            scale: reduce ? 1 : [1, 1.06, 1],
          }}
          transition={{
            background: { duration: 0.5 },
            scale: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
          }}
        />
        {/* soft rays */}
        <span
          aria-hidden
          className={cn("absolute rounded-full opacity-40", compact ? "size-[210px]" : "size-[260px]")}
          style={{
            background: `repeating-conic-gradient(from 0deg, ${tint.glow} 0deg 6deg, transparent 6deg 24deg)`,
            maskImage: "radial-gradient(circle, #000 30%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(circle, #000 30%, transparent 70%)",
          }}
        />
        <AnimatePresence mode="wait">
          <motion.button
            key={tier}
            type="button"
            onClick={() => {
              haptic(status === "earned" ? [6, 40, 10] : 8);
              setSpins((s) => s + 1);
            }}
            aria-label={`${m.label} badge, ${STATUS_COPY[status]}. Tap to spin.`}
            data-testid="featured-badge"
            data-status={status}
            className="relative outline-none focus-visible:ring-4 focus-visible:ring-[#075EE8]/40"
            style={{ perspective: 600 }}
            initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -12 }}
            animate={{
              scale: 1,
              opacity: 1,
              rotate: 0,
              y: reduce ? 0 : [0, -6, 0],
            }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{
              scale: { type: "spring", stiffness: 260, damping: 18 },
              opacity: { duration: 0.2 },
              y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
            }}
            whileTap={{ scale: 0.94 }}
          >
            <motion.span className="block" style={{ rotateY: spin }}>
              <TierBadge tier={m.id} status={status} size={compact ? 116 : 156} vivid />
            </motion.span>
          </motion.button>
        </AnimatePresence>
      </div>

      {/* Featured badge details */}
      <div className="relative text-center">
        {zero ? (
          <div data-testid="milestone-zero">
            <span
              className="inline-flex h-6 items-center rounded-full bg-white/80 px-2.5 text-[11px] font-bold uppercase leading-[14px] tracking-[1.2px] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              style={{ color: tint.ink }}
            >
              Start your collection
            </span>
            <p
              className="mt-2 text-[24px] font-black italic leading-[30px] tracking-[-0.02em]"
              style={{ color: tint.ink }}
            >
              Unlock your first badge
            </p>
            <p
              className="mt-0.5 text-[14px] font-bold leading-[20px]"
              style={{ color: tint.bar }}
            >
              {m.label} · {rewardLabel(m)}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2">
              <p
                className="text-[24px] font-black italic leading-[32px] tracking-[-0.02em]"
                style={{ color: tint.ink }}
              >
                {m.label}
              </p>
              <span
                className={cn(
                  "flex h-5 items-center rounded-[20px] border px-2 text-[11px] font-bold italic leading-[14px]",
                  status === "earned"
                    ? "border-airtel-success-line bg-airtel-success-soft text-airtel-success"
                    : status === "pending"
                      ? "border-airtel-warning-line bg-airtel-warning-soft text-airtel-warning-text"
                      : "border-gen4-bg-400 bg-white/70 text-refer-ink",
                )}
              >
                {STATUS_COPY[status]}
              </span>
            </div>
            <p
              className="mt-0.5 text-[14px] font-bold leading-[20px]"
              style={{ color: tint.bar }}
            >
              {rewardLabel(m)}
            </p>
          </>
        )}
        <p className="mx-auto mt-1 max-w-[280px] text-[12px] leading-[18px] text-[#3E4146]">
          {caption}
        </p>
        <div className="mx-auto mt-3 w-[240px]">
          <div className="h-2 overflow-hidden rounded-full bg-white/80 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: tint.bar }}
              initial={false}
              animate={{ width: `${pct * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.6 }}
            />
          </div>
          <p className="mt-1 flex justify-between text-[11px] font-semibold leading-[14px] text-[#696B6F] tabular">
            <span>This month</span>
            <span>
              {Math.min(count, m.target)} / {m.target}
            </span>
          </p>
        </div>
      </div>

      {/* Badge shelf */}
      <div className={cn("relative mx-auto w-full max-w-[335px]", compact ? "mt-4" : "mt-5")}>
        <span
          className="absolute left-[12%] right-[12%] top-[28px] h-[3px] rounded-full bg-white/80"
          aria-hidden
        />
        <ol
          className="relative grid grid-cols-4"
          role="tablist"
          aria-label="Badges"
        >
          {ms.map((b, i) => {
            const on = b.id === tier;
            return (
              <li key={b.id} className="flex justify-center">
                <button
                  role="tab"
                  aria-selected={on}
                  aria-label={`${b.label}, ${STATUS_COPY[statuses[i]]}`}
                  data-testid={`shelf-${b.id}`}
                  data-status={statuses[i]}
                  onClick={() => {
                    haptic(6);
                    onTier(b.id);
                  }}
                  className="flex flex-col items-center gap-1"
                >
                  <motion.span
                    className={cn(
                      "flex size-[60px] items-center justify-center rounded-full",
                      on
                        ? "bg-white shadow-[0_6px_16px_rgba(0,0,0,0.12)]"
                        : "bg-transparent",
                    )}
                    animate={{ scale: on ? 1.06 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  >
                    <TierBadge tier={b.id} status={statuses[i]} size={44} />
                  </motion.span>
                  <span
                    className={cn(
                      "text-[11px] leading-[14px]",
                      on
                        ? "font-bold text-[#292C31]"
                        : "font-medium text-[#696B6F]",
                    )}
                  >
                    {b.label}
                  </span>
                  <span className="-mt-1 text-[10px] leading-[12px] text-[#87888A] tabular">
                    {b.target}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="relative mt-3 text-center text-[11px] leading-[16px] text-[#696B6F]">
        {zero
          ? "Collect all 4 badges every month. Tap a badge to see it."
          : isTop
            ? "Platinum is the highest tier you can reach each month."
            : `Next: ${ms[idx + 1].label} at ${ms[idx + 1].target} referrals`}
      </p>
    </motion.section>
  );
}
