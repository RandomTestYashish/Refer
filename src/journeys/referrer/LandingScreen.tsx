import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { BadgeIndianRupee, Receipt, Smartphone, UserPlus, WifiOff } from "lucide-react";
import { Screen, ScreenBody } from "@/components/app/primitives";
import { copyInviteLink } from "@/components/app/InviteKit";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMilestones, monthName } from "@/components/refer/MilestoneCollection";
import { useStartInvite } from "@/components/refer/ContactsPrompt";
import { PersonAvatar, SUGGEST_PHOTO } from "@/components/card/people";
import { activeLink, useProto } from "@/store/useProto";
import { CONTACTS, PERSONAL_LINK, REFERRER } from "@/domain/data";
import type { Referral, ReferralStatus } from "@/domain/types";
import type { TierStatus } from "@/store/useProto";
import { nativeShare } from "@/lib/share";
import { haptic, useOnline } from "@/lib/device";
import { cn, inr } from "@/lib/utils";

import backIcon from "@/assets/card/back-plain.svg";
import dividerTop from "@/assets/card/divider-top.svg";
import dividerBottom from "@/assets/card/divider-bottom.svg";
import giftIconBg from "@/assets/card/gift-icon-bg.svg";
import giftIconLogo from "@/assets/card/gift-icon-logo.svg";
import iconSearch from "@/assets/card/icon-search.svg";
import iconCopy from "@/assets/card/icon-copy.svg";
import iconWhatsapp from "@/assets/card/icon-whatsapp.svg";
import suggestBg from "@/assets/card/suggest-bg.png";
import statusCell from "@/assets/card/status-cell.svg";
import statusPlus from "@/assets/card/status-lock.svg";
import badges from "@/assets/card/badges.png";
import badgeShadow from "@/assets/card/badge-shadow.svg";
import badgeShadowSm from "@/assets/card/badge-shadow-sm.svg";
import lockBg from "@/assets/card/lock-bg.svg";
import iconLock from "@/assets/card/icon-lock.svg";
import chevronRight from "@/assets/card/chevron-right.svg";
import chevronRightBlue from "@/assets/card/chevron-right-blue.svg";
import chevronDown from "@/assets/card/chevron-down.svg";

/** Badge names and sprite columns from the Figma "Your milestones" section, in tier order. */
const BADGES = [
  { name: "Spark", x: -88.65 },
  { name: "Rise", x: -189.65 },
  { name: "Thrive", x: -288.65 },
  { name: "Legend", x: -393.65 },
];
const SPRITE_W = 582.496;
const SPRITE_H = 194.165;

/**
 * A02 — Refer Airtel app (Figma "Refer landing", 375 wide).
 * Earn headline → gift card → Search & Invite → share actions → suggested connections →
 * milestones → my referrals → how it works → FAQs & T&C → footer.
 */
export function LandingScreen() {
  const rules = useProto((s) => s.rules);
  const navigate = useProto((s) => s.navigate);
  const back = useProto((s) => s.back);
  const online = useOnline();
  const invite = useStartInvite();

  const bodyRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll({ container: bodyRef });
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  const shareMore = async () => {
    haptic(6);
    const text = `Join me on the Airtel app — get ${inr(rules.friendReward)} + ${rules.friendDataBenefit} data on your first recharge: https://${PERSONAL_LINK}`;
    const res = await nativeShare({ title: "Join me on Airtel", text });
    if (res === "unsupported") navigate("a_preview", { mode: "manual", channel: "sms" });
  };

  return (
    <Screen className="relative">
      {/* Gen4 Top Nav · L1 */}
      <header
        className={cn(
          "relative z-20 grid h-[72px] shrink-0 grid-cols-[40px_1fr_40px] items-center gap-3 border-b bg-white px-4 transition-colors",
          scrolled ? "border-[#E6E9EF]" : "border-transparent",
        )}
      >
        <button onClick={back} aria-label="Back" className="flex size-10 items-center justify-center rounded-full active:scale-90 active:bg-black/5">
          <img src={backIcon} alt="" className="size-6" />
        </button>
        <h1 className="text-center text-[20px] font-bold leading-[22px] text-[#292C31]">Refer airtel app</h1>
        <span className="size-10" aria-hidden />
      </header>
      <AnimatePresence>
        {!online && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="z-10 shrink-0 overflow-hidden bg-[#232326] text-white" role="status" data-testid="offline-banner">
            <p className="flex items-center gap-2 px-5 py-2 text-[12.5px]">
              <WifiOff className="size-4" /> You're offline. You can look around, but invites need a connection.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <ScreenBody ref={bodyRef} className="bg-white">
        <div className="relative pb-[44px]">
          {/* Soft grey band behind the gift card */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] overflow-hidden" aria-hidden>
            <div className="absolute left-[-280px] top-[22px] flex h-[450px] w-[903px] items-center justify-center">
              <div className="h-[232px] w-[873px] -rotate-[15deg] bg-[#E9EBEE] blur-[57px]" />
            </div>
          </div>

          {/* Value proposition */}
          <section className="relative flex flex-col items-center" aria-label={`Earn up to ${inr(rules.yearlyEarningCap)} a year`} data-testid="value-prop">
            <Divider src={dividerTop} />
            <motion.p
              className="mt-[11px] bg-clip-text text-[28px] font-black italic leading-[32px] text-transparent"
              style={{ backgroundImage: "linear-gradient(98.06deg, #E03E43 0.45%, #741619 59.5%, #E03E43 128.4%)", backgroundSize: "200% 100%" }}
              animate={{ backgroundPosition: ["0% 0%", "100% 0%", "0% 0%"] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              Earn up to {inr(rules.yearlyEarningCap)}
            </motion.p>
            <p className="mt-[7px] text-[26px] font-normal leading-[32px] text-[#151515]">a year by inviting friends</p>

            <GiftCard className="mt-[26px]" onClick={() => online && invite()} />

            <p className="mt-[22px] bg-gradient-to-b from-[#1C1716] to-[#82181C] bg-clip-text text-[14px] leading-[32px] tracking-[-0.72px] text-transparent" data-testid="reward-split">
              {inr(rules.referrerReward)} for you · {inr(rules.friendReward)} + {rules.friendDataBenefit.replace(" ", "")} data for them.
            </p>
            <Divider src={dividerBottom} className="mt-[2px]" />
          </section>

          {/* Primary action */}
          <section className="relative mx-4 mt-[19px]" aria-label="Invite a friend">
            <motion.button
              whileTap={{ scale: 0.985 }}
              onClick={invite}
              disabled={!online}
              data-testid="invite-friends"
              className="flex h-14 w-full items-center justify-center gap-1 rounded-[16px] border border-black bg-black px-3 text-[14px] font-medium leading-[16px] text-white disabled:border-gen4-black-400 disabled:bg-gen4-black-300 disabled:text-gen4-black-500"
            >
              <span className="relative size-5">
                <img src={iconSearch} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
              </span>
              Search &amp; Invite Friends
            </motion.button>

            <div className="mt-6 flex justify-center gap-[42px]">
              <IconAction label="Copy" onClick={() => void copyInviteLink()}>
                <span className="relative size-6">
                  <img src={iconCopy} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
                </span>
              </IconAction>
              <IconAction label="Whatsapp" highlight onClick={() => navigate("a_preview", { mode: "manual", channel: "whatsapp" })}>
                <span className="relative size-8">
                  <img src={iconWhatsapp} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
                </span>
              </IconAction>
              <IconAction label="More" onClick={() => void shareMore()}>
                <span className="relative size-6" aria-hidden>
                  <span className="absolute inset-[8.33%]">
                    <span className="absolute inset-[17.31%_56.54%_56.54%_17.31%] rounded-[1px] border-[1.2px] border-black" />
                    <span className="absolute inset-[56.54%_56.54%_17.31%_17.31%] rounded-[3px] border-[1.2px] border-black" />
                    <span className="absolute inset-[17.31%_17.31%_56.54%_56.54%] rounded-[3px] border-[1.2px] border-black" />
                    <span className="absolute inset-[56.54%_17.31%_17.31%_56.54%] rounded-[1px] border-[1.2px] border-black" />
                  </span>
                </span>
              </IconAction>
            </div>
          </section>

          <SuggestedConnections />
          <MilestonesSection />
          <MyReferrals />
          <HowItWorks />
          <FaqTerms />

          {/* Footer */}
          <footer className="relative mx-4 mt-[62px]">
            <p className="text-[36px] font-black italic leading-[44px] tracking-[-0.72px] text-[#EAEAEA]">
              Refer more.
              <br />
              Earn more.
            </p>
            <button onClick={invite} className="mt-3 flex h-5 items-center gap-0.5 text-[14px] font-medium leading-[16px] text-[#075EE8] active:opacity-60">
              Start inviting
              <span className="relative size-5">
                <img src={chevronRightBlue} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
              </span>
            </button>
          </footer>
        </div>
      </ScreenBody>
    </Screen>
  );
}

/** 98 × 6 ornament line (the Figma asset is drawn vertically and rotated 90°). */
function Divider({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn("relative flex h-[6px] w-[98.26px] items-center justify-center", className)} aria-hidden>
      <div className="flex-none rotate-90">
        <div className="relative h-[98.26px] w-[6px]">
          <div className="absolute inset-[-0.51%_0]">
            <img src={src} alt="" className="block size-full max-w-none" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Ambient particles around the gift card: fixed positions (relative to the card box) so the layout is stable. */
const PARTICLES = [
  { x: -26, y: 18, s: 6, kind: "spark", c: "#E03E43", d: 0 },
  { x: -14, y: 92, s: 4, kind: "dot", c: "#F9C9CB", d: 0.8 },
  { x: -34, y: 150, s: 8, kind: "spark", c: "#FFC3C5", d: 1.6 },
  { x: -18, y: 214, s: 5, kind: "dot", c: "#E03E43", d: 2.3 },
  { x: -30, y: 262, s: 4, kind: "dot", c: "#F0D2D3", d: 0.4 },
  { x: 214, y: 6, s: 5, kind: "dot", c: "#F9C9CB", d: 1.2 },
  { x: 224, y: 64, s: 8, kind: "spark", c: "#E03E43", d: 2 },
  { x: 210, y: 128, s: 4, kind: "dot", c: "#FFC3C5", d: 0.2 },
  { x: 230, y: 188, s: 6, kind: "spark", c: "#F9C9CB", d: 1.4 },
  { x: 212, y: 246, s: 5, kind: "dot", c: "#E03E43", d: 2.6 },
  { x: 40, y: -22, s: 5, kind: "spark", c: "#FFC3C5", d: 1 },
  { x: 150, y: -18, s: 4, kind: "dot", c: "#E03E43", d: 2.8 },
  { x: 96, y: -30, s: 6, kind: "dot", c: "#F0D2D3", d: 0.6 },
  { x: 24, y: 276, s: 4, kind: "dot", c: "#F9C9CB", d: 1.8 },
  { x: 170, y: 280, s: 6, kind: "spark", c: "#E03E43", d: 0.9 },
] as const;

function Particle({ kind, s, c }: { kind: "spark" | "dot"; s: number; c: string }) {
  if (kind === "dot") return <span className="block rounded-full" style={{ width: s, height: s, background: c, boxShadow: `0 0 ${s * 1.5}px ${c}` }} />;
  return (
    <svg width={s * 2} height={s * 2} viewBox="0 0 20 20" style={{ filter: `drop-shadow(0 0 ${s / 2}px ${c})` }}>
      <path d="M10 0C10.8 6 14 9.2 20 10C14 10.8 10.8 14 10 20C9.2 14 6 10.8 0 10C6 9.2 9.2 6 10 0Z" fill={c} />
    </svg>
  );
}

/** Burst of particles fired from the logo when it flips. */
const BURST = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const r = 70 + (i % 3) * 14;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, c: ["#E03E43", "#F9C9CB", "#FFC3C5"][i % 3], s: 4 + (i % 3) * 2, kind: i % 2 ? "dot" : "spark" } as const;
});

/** One face of the Airtel logo coin (front and back are the same art). */
function LogoFace({ back }: { back?: boolean }) {
  return (
    <span className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: back ? "rotateY(180deg)" : undefined }}>
      <img src={giftIconBg} alt="" className="absolute inset-0 size-[99px]" />
      <span className="absolute inset-0 flex items-center justify-center">
        <img src={giftIconLogo} alt="" className="size-[49.5px]" />
      </span>
    </span>
  );
}

/** Figma "Gift card": 198 × 261, white→blush gradient, Airtel icon, "Give your friend AIRTEL APP". Tap the logo to flip it. */
function GiftCard({ className, onClick }: { className?: string; onClick: () => void }) {
  const [turns, setTurns] = useState(0);
  const [burst, setBurst] = useState(0);
  const flip = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    haptic([6, 30, 6]);
    setTurns((t) => t + 1);
    setBurst((b) => b + 1);
  };
  const open = () => {
    haptic(8);
    onClick();
  };

  return (
    <div className={cn("relative h-[261.36px] w-[198px] shrink-0", className)}>
      {/* Ambient particles */}
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute"
          style={{ left: p.x, top: p.y }}
          animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5], scale: [0.8, 1.15, 0.8], rotate: p.kind === "spark" ? [0, 90, 0] : 0 }}
          transition={{ duration: 3.2 + (i % 4) * 0.6, delay: p.d, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        >
          <Particle kind={p.kind} s={p.s * 1.6} c={p.c} />
        </motion.span>
      ))}

      <motion.div
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open())}
        aria-label="Give your friend the Airtel app — invite friends"
        className="absolute inset-0 cursor-pointer rounded-[24px] border border-white text-left shadow-[0_18px_34px_rgba(70,40,40,0.14),0_4px_12px_rgba(40,30,30,0.05)] outline-none focus-visible:ring-2 focus-visible:ring-[#075EE8]"
        animate={{ y: [0, -5, 0], rotate: [0, -0.6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        whileTap={{ scale: 0.97, rotate: 0 }}
        data-testid="gift-card"
      >
        <span
          className="pointer-events-none absolute inset-0 rounded-[24px]"
          style={{
            backgroundImage:
              "linear-gradient(143.87deg, #FFFFFF 34.85%, #F4F2F2 75.46%, #F0D2D3 127.37%, #F9C9CB 172.8%, #F9C9CB 218.22%, #FFC3C5 257.15%, #FFC3C5 289.6%)",
          }}
        />
        {/* Sheen sweeping across the card */}
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]" aria-hidden>
          <motion.span
            className="absolute -inset-y-4 w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
            initial={{ x: -120 }}
            animate={{ x: 260 }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 3.4, ease: "easeInOut" }}
          />
        </span>

        {/* Logo coin: tap to flip; the back shows the same logo */}
        <span className="absolute left-[48.5px] top-[44.53px] size-[99px]" style={{ perspective: 600 }}>
          {/* Particle burst on each flip */}
          <AnimatePresence>
            {burst > 0 &&
              BURST.map((p, i) => (
                <motion.span
                  key={`${burst}-${i}`}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-10"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                  animate={{ x: p.x, y: p.y, opacity: [1, 1, 0], scale: 1.4 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  onAnimationComplete={() => i === BURST.length - 1 && setBurst(0)}
                  aria-hidden
                >
                  <Particle kind={p.kind} s={p.s * 1.4} c={p.c} />
                </motion.span>
              ))}
          </AnimatePresence>
          <motion.button
            type="button"
            onClick={flip}
            onKeyDown={(e) => e.stopPropagation()}
            aria-label="Flip the Airtel logo"
            data-testid="logo-flip"
            className="absolute inset-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#075EE8]"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateY: turns * 180 }}
            transition={{ type: "spring", stiffness: 140, damping: 14 }}
            whileTap={{ scale: 0.92 }}
          >
            <LogoFace />
            <LogoFace back />
          </motion.button>
        </span>

        <span
          className="absolute left-1/2 top-[183.13px] -translate-x-1/2 whitespace-nowrap text-center text-[9.5px] font-bold uppercase leading-[12px] tracking-[1.52px] text-[#6E5F5E]"
          style={{ fontFamily: "'Figtree', 'Inter', sans-serif" }}
        >
          Give your friend
        </span>
        <span className="absolute left-[-1px] top-[201.34px] flex w-[198px] justify-center">
          <span className="bg-gradient-to-b from-[#1C1716] to-[#82181C] bg-clip-text text-center text-[24px] font-extrabold uppercase leading-[32px] text-transparent">Airtel app</span>
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_2px_4px_9px_rgba(90,70,70,0.1)]" />
      </motion.div>
    </div>
  );
}

/** Gen4 Icon Action: 64 ring around a 60 gradient cell, 11/16 Medium label. */
function IconAction({ label, children, onClick, highlight }: { label: string; children: ReactNode; onClick: () => void; highlight?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={() => {
        haptic(6);
        onClick();
      }}
      className="flex w-16 flex-col items-center gap-2 text-[11px] font-medium leading-[16px] text-[#292C31]"
    >
      <span className="relative size-[60px] drop-shadow-[0_5px_2.81px_rgba(143,165,227,0.2)]">
        <span className={cn("absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2", highlight ? "border-[#3DA700]" : "border-[#F0F4F9]")} />
        <span className="absolute left-1/2 top-1/2 size-[60px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gradient-to-b from-[#F0F4F9] to-white" />
        <span className="absolute inset-0 flex items-center justify-center">{children}</span>
      </span>
      {label}
    </motion.button>
  );
}

function SectionTitle({ children, action, className }: { children: ReactNode; action?: { label: string; onClick: () => void; testId?: string }; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2", className)}>
      <h3 className="flex-1 text-[16px] font-bold leading-[18px] text-[#292C31]">{children}</h3>
      {action && (
        <button onClick={action.onClick} data-testid={action.testId} className="h-5 text-[14px] font-medium leading-[16px] text-[#075EE8] active:opacity-60">
          {action.label}
        </button>
      )}
    </div>
  );
}

const LAST_RECHARGE: Record<string, number> = { c_rahul: 5, c_priya: 2, c_ankit: 9, c_neha: 12, c_rohan: 3, c_sneha: 7 };

/** Figma "Suggested connections": 134-wide widget cards with a dashed initials avatar and a + badge. */
function SuggestedConnections() {
  const referrals = useProto((s) => s.referrals);
  const setSelected = useProto((s) => s.setSelected);
  const online = useOnline();
  const invite = useStartInvite();

  const people = CONTACTS.map((c) => {
    const r = referrals.find((x) => x.contactId === c.id);
    const invited = !!r && r.status !== "expired" && (!["invited", "link_opened"].includes(r.status) || activeLink(r).state === "active");
    return { ...c, invited };
  }).sort((a, b) => Number(a.invited) - Number(b.invited));

  return (
    <section className="relative mt-[28.5px]" aria-labelledby="sc-title" data-testid="suggested-contacts">
      <SectionTitle className="mx-4">
        <span id="sc-title">Suggested connections</span>
      </SectionTitle>
      <ul className="no-scrollbar mt-[14px] flex snap-x gap-3 overflow-x-auto scroll-pl-4 px-4 pb-1" aria-label="Suggested connections">
        {people.map((p) => (
          <li key={p.id} className="shrink-0 snap-start">
            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={p.invited || !online}
              onClick={() => {
                setSelected([p.id]);
                invite();
              }}
              aria-label={p.invited ? `${p.name} already invited` : `Invite ${p.name}`}
              className="flex w-[134px] flex-col items-center gap-4 rounded-[16px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5] p-4 disabled:opacity-100"
            >
              <span className="relative">
                {p.id === "c_sneha" ? (
                  <img src={SUGGEST_PHOTO} alt="" className="size-11 rounded-full object-cover" />
                ) : (
                  <span className="relative flex size-11 items-center justify-center rounded-full border border-dashed border-[#9CBFF6]">
                    <img src={suggestBg} alt="" className="absolute inset-0 size-full rounded-full object-cover" />
                    <span className="relative text-[18px] font-bold leading-[20px] text-[#9CBFF6]">{p.name.split(" ").map((w) => w[0]).join("")}</span>
                  </span>
                )}
                {!p.invited && (
                  <span className="absolute right-[-4px] top-[-4px] size-5" aria-hidden>
                    <img src={statusCell} alt="" className="absolute inset-0 size-full" />
                    <span className="absolute inset-[20%]">
                      <img src={statusPlus} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
                    </span>
                  </span>
                )}
              </span>
              <span className="flex w-[84px] flex-col gap-1 text-center text-[#292C31]">
                <span className="truncate text-[12px] font-bold leading-[14px]">{p.name}</span>
                <span className={cn("text-[11px] leading-[16px]", p.invited && "font-medium text-[#0F7033]")}>
                  {p.invited ? "Invite sent" : `Last recharged ${LAST_RECHARGE[p.id] ?? 4} days ago`}
                </span>
              </span>
            </motion.button>
          </li>
        ))}
        <li className="w-px shrink-0" aria-hidden />
      </ul>
    </section>
  );
}

/** Sprite window onto the locked (top row) or unlocked (bottom row) badge art. */
function BadgeArt({ index, earned, size, spriteW, spriteH, x }: { index: number; earned: boolean; size: number; spriteW: number; spriteH: number; x: number }) {
  return (
    <span className="relative block overflow-hidden" style={{ width: size, height: size }} aria-hidden>
      <img
        src={badges}
        alt=""
        className="absolute max-w-none"
        style={{ width: spriteW, height: spriteH, left: x, top: earned ? -1 - spriteH / 2 : -1, transition: "top 0.4s" }}
        data-badge={index}
      />
    </span>
  );
}

function MilestonesSection() {
  const navigate = useProto((s) => s.navigate);
  const { ms, count, statuses, earned, inProgress } = useMilestones();
  const [open, setOpen] = useState<number | null>(null);
  const month = monthName();
  const firstEarned = statuses.lastIndexOf("earned");

  return (
    <section className="relative mx-[14px] mt-8" aria-labelledby="ms-title" data-testid="milestones">
      <SectionTitle action={{ label: "View all", onClick: () => navigate("a_milestones"), testId: "milestones-view-all" }}>
        <span id="ms-title">Your milestones</span>
      </SectionTitle>

      <button
        onClick={() => navigate("a_milestones")}
        className="relative mt-[13px] h-[98px] w-full overflow-hidden rounded-[16px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5] text-left active:scale-[0.99]"
      >
        <span className="absolute left-[15px] top-[15.44px] size-16 overflow-hidden">
          <span className="absolute left-[12.72px] top-[37.1px] h-[16.85px] w-[37.56px]">
            <span className="absolute inset-[-94.45%_-42.37%]">
              <img src={badgeShadowSm} alt="" className="block size-full max-w-none" />
            </span>
          </span>
          <span className="absolute left-0 top-0">
            <BadgeArt index={Math.max(firstEarned, 0)} earned={firstEarned >= 0} size={64} spriteW={386.257} spriteH={128.752} x={-61.12 + (BADGES[Math.max(firstEarned, 0)].x - BADGES[0].x) * (386.257 / SPRITE_W)} />
          </span>
        </span>
        <span className="absolute left-[93.44px] top-[29.03px] text-[16px] font-bold leading-[18px] text-[#292C31]" data-testid="milestone-summary">
          {earned} of {ms.length} badges · {month}
        </span>
        <span className="absolute left-[93.44px] top-[55.03px] text-[14px] leading-[16px] text-[#696B6F]">
          {count} successful {count === 1 ? "referral" : "referrals"} this month
        </span>
      </button>

      <div className="mt-4 grid grid-cols-[166px_166px] gap-x-[14px] gap-y-4">
        {ms.map((m, i) => (
          <BadgeCard key={m.id} index={i} target={m.target} status={statuses[i]} onClick={() => setOpen(i)} />
        ))}
      </div>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent>
          {open !== null && (
            <BadgeSheet index={open} status={statuses[open]} target={ms[open].target} reward={ms[open].reward} count={count} inProgress={inProgress} onClose={() => setOpen(null)} />
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}

function StatusTag({ status }: { status: TierStatus }) {
  const s = {
    earned: { label: "Unlocked", cls: "border-[#0F7033] bg-[#D1EFDC] text-[#0F7033]" },
    pending: { label: "In progress", cls: "border-[#C9A227] bg-[#FFF0B8] text-[#8F4C00]" },
    locked: { label: "Locked", cls: "border-[#8E9AA9] bg-[#E6E9EF] text-[#292C31]" },
  }[status];
  return <span className={cn("inline-flex items-center rounded-[20px] border px-3 py-1 text-[11px] font-bold italic leading-[14px]", s.cls)}>{s.label}</span>;
}

function BadgeCard({ index, target, status, onClick }: { index: number; target: number; status: TierStatus; onClick: () => void }) {
  const b = BADGES[index];
  const earned = status === "earned";
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      aria-label={`${b.name}: ${target} ${target === 1 ? "referral" : "referrals"}, ${status === "earned" ? "unlocked" : status === "pending" ? "in progress" : "locked"}`}
      className="relative h-[222.22px] w-[166px] overflow-hidden rounded-[16px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5]"
      data-testid={`badge-${index}`}
    >
      <span className="absolute left-[51.18px] top-[79.23px] h-[25.41px] w-[56.64px]">
        <span className="absolute inset-[-94.45%_-42.37%]">
          <img src={badgeShadow} alt="" className="block size-full max-w-none" />
        </span>
      </span>
      <motion.span
        className="absolute left-[calc(50%-0.5px)] top-[15px] -translate-x-1/2"
        animate={earned ? { rotateY: [0, 360] } : {}}
        transition={{ duration: 1.1, ease: "easeOut" }}
      >
        <BadgeArt index={index} earned={earned} size={100} spriteW={SPRITE_W} spriteH={SPRITE_H} x={b.x} />
      </motion.span>
      {!earned && (
        <span className="absolute size-8" style={{ left: index % 2 ? 102.1 : 100.1, top: 22.69 }} aria-hidden>
          <span className="absolute inset-[-37.5%]">
            <img src={lockBg} alt="" className="block size-full max-w-none" />
          </span>
          <span className="absolute inset-1 flex items-center justify-center p-[3px]">
            <span className="relative size-[18px]">
              <img src={iconLock} alt="" className="absolute inset-[8.33%] size-[83.34%]" />
            </span>
          </span>
        </span>
      )}
      <span className="absolute inset-x-0 top-[121px] text-center text-[24px] font-bold italic leading-[18px] text-black">{b.name}</span>
      <span className="absolute inset-x-0 top-[149px] text-center text-[12px] leading-[18px] text-[#696B6F]">
        {target} referral{target === 1 ? "" : "s"}
      </span>
      <span className="absolute inset-x-0 top-[183px] flex justify-center">
        <StatusTag status={status} />
      </span>
    </motion.button>
  );
}

function BadgeSheet({
  index,
  status,
  target,
  reward,
  count,
  inProgress,
  onClose,
}: {
  index: number;
  status: TierStatus;
  target: number;
  reward: number | null;
  count: number;
  inProgress: number;
  onClose: () => void;
}) {
  const invite = useStartInvite();
  const b = BADGES[index];
  const left = Math.max(target - count, 0);
  return (
    <>
      <SheetHeader className="items-center text-center">
        <div className="mx-auto mb-2">
          <BadgeArt index={index} earned={status === "earned"} size={100} spriteW={SPRITE_W} spriteH={SPRITE_H} x={b.x} />
        </div>
        <SheetTitle className="text-[24px] font-bold italic">{b.name}</SheetTitle>
        <SheetDescription>
          {status === "earned"
            ? `Unlocked this month with ${count} successful ${count === 1 ? "referral" : "referrals"}.`
            : `${left} more successful ${left === 1 ? "referral" : "referrals"} to unlock${inProgress ? ` · ${inProgress} in progress` : ""}.`}
        </SheetDescription>
      </SheetHeader>
      <div className="space-y-3 px-5 pb-8 pt-3">
        <div className="flex items-center justify-between rounded-[14px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5] px-4 py-3 text-[14px]">
          <span className="text-[#696B6F]">Badge reward</span>
          <span className="font-bold text-[#292C31]">{reward ? inr(reward) : "To be announced"}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E6E9EF]" role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(count, target)}>
          <motion.div className="h-full rounded-full bg-[#0F7033]" initial={{ width: 0 }} animate={{ width: `${Math.min(count / target, 1) * 100}%` }} transition={{ duration: 0.6 }} />
        </div>
        <p className="text-center text-[12px] text-[#696B6F] tabular">
          {Math.min(count, target)} / {target} this month
        </p>
        {status !== "earned" && (
          <button
            onClick={() => {
              onClose();
              setTimeout(invite, 200);
            }}
            className="flex h-12 w-full items-center justify-center rounded-[12px] border border-black bg-black text-[14px] font-medium text-white active:scale-[0.99]"
          >
            Invite friends
          </button>
        )}
      </div>
    </>
  );
}

/** Plain-language status pill for a referral (Figma "Refer/Status pill"). */
function referralCopy(r: Pick<Referral, "status">, reward: number): { pill: string; tone: "warning" | "success" | "neutral" | "error"; body: string } {
  const s: ReferralStatus = r.status;
  switch (s) {
    case "invited":
    case "link_opened":
      return { pill: "Invite sent", tone: "neutral", body: "Waiting for your friend to join with your link." };
    case "accepted":
    case "pending_recharge":
    case "transaction_completed":
      return { pill: "Pending action", tone: "warning", body: "Your friend still needs to complete the eligible action." };
    case "reward_processing":
      return { pill: "Reward processing", tone: "warning", body: "Your referral is being validated." };
    case "reward_credited":
      return { pill: "Reward credited", tone: "success", body: `${inr(reward)} cashback has been credited.` };
    case "expired":
      return { pill: "Link expired", tone: "neutral", body: "Resend to give your friend a fresh link." };
    case "not_eligible":
      return { pill: "Not eligible", tone: "error", body: "This friend can't earn a referral reward." };
    case "failed":
      return { pill: "Failed", tone: "error", body: "Something went wrong. We'll retry automatically." };
  }
}

const PILL: Record<string, string> = {
  warning: "bg-[#FFF0B8] text-[#8F4C00]",
  success: "bg-[#D1EFDC] text-[#0F7033]",
  neutral: "bg-[#E6E9EF] text-[#485B76]",
  error: "bg-[#FDE2E2] text-[#B42318]",
};

const fmtDate = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Sample rows from the Figma frame, shown until the first real invite is sent. */
const SAMPLE = [
  { id: "s1", contactId: "c_ankit", name: "Ankit Verma", status: "pending_recharge" as ReferralStatus },
  { id: "s2", contactId: "c_priya", name: "Priya Nair", status: "reward_processing" as ReferralStatus },
  { id: "s3", contactId: "c_rahul", name: "Rahul Sharma", status: "reward_credited" as ReferralStatus },
];

function MyReferrals() {
  const referrals = useProto((s) => s.referrals);
  const reward = useProto((s) => s.rules.referrerReward);
  const navigate = useProto((s) => s.navigate);
  const sample = referrals.length === 0;
  const rows = useMemo(
    () =>
      sample
        ? SAMPLE.map((r) => ({ ...r, createdAt: new Date(2026, 10, 18).getTime() }))
        : referrals.slice(0, 3).map((r) => ({ id: r.id, contactId: r.contactId, name: r.name, status: r.status, createdAt: r.createdAt })),
    [referrals, sample],
  );

  return (
    <section className="relative mx-[14.5px] mt-8" aria-labelledby="mr-title" data-testid="my-referrals">
      <SectionTitle action={{ label: "View all", onClick: () => navigate("a_dashboard"), testId: "referrals-view-all" }}>
        <span id="mr-title">My Referrals</span>
      </SectionTitle>
      <ul className="mt-4 overflow-hidden rounded-[16px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5]">
        <AnimatePresence initial={false}>
          {rows.map((r, i) => {
            const c = referralCopy(r, reward);
            return (
              <motion.li key={r.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <button
                  onClick={() => (sample ? navigate("a_dashboard") : navigate("a_detail", { id: r.id }))}
                  className={cn("flex w-full items-start gap-3 px-4 py-3 text-left active:bg-black/[0.03]", i > 0 && "border-t border-[#E6E9EF]")}
                >
                  <PersonAvatar id={r.contactId} name={r.name} size={36} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14px] font-semibold text-[#292C31]">{r.name}</span>
                      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold", PILL[c.tone])}>{c.pill}</span>
                    </span>
                    <span className="text-[12px] leading-[16px] text-[#696B6F]">{c.body}</span>
                    <span className="text-[11px] text-[#A0A2A4]">Invited {fmtDate(r.createdAt)}</span>
                  </span>
                  <img src={chevronRight} alt="" className="size-4 shrink-0" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}

function HowItWorks() {
  const rules = useProto((s) => s.rules);
  const steps = [
    { icon: UserPlus, t: "Invite a friend", d: "Share your link or pick friends from your contacts." },
    { icon: Smartphone, t: "Friend downloads Airtel", d: `They open your link within ${rules.linkValidityHours} hours and sign in.` },
    { icon: Receipt, t: "Friend recharges", d: `A first recharge of ${inr(rules.minTransaction)} or more within ${rules.firstTxnDeadlineDays} days.` },
    { icon: BadgeIndianRupee, t: "You both get rewarded", d: `You get ${inr(rules.referrerReward)}, your friend gets ${inr(rules.friendReward)} + ${rules.friendDataBenefit}.` },
  ];
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  return (
    <section className="relative mt-8" aria-labelledby="hiw-title">
      <SectionTitle className="mx-4">
        <span id="hiw-title">How it works</span>
      </SectionTitle>
      <ol
        ref={listRef}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / 323))}
        className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-pl-4 px-4"
        data-testid="how-it-works"
      >
        {steps.map(({ icon: Icon, t, d }, i) => (
          <li
            key={t}
            className="relative flex h-[182px] w-[303px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[16px] border border-[#E6E9EF] p-4"
            style={{ background: "radial-gradient(180px 140px at 90% 10%, #FBE9EA 0%, #FFFFFF 100%)" }}
          >
            <span className="pointer-events-none absolute -right-2 -top-6 text-[110px] font-black italic leading-none text-[#82181C]/[0.06]" aria-hidden>
              {i + 1}
            </span>
            <span className="relative flex size-11 items-center justify-center rounded-[12px] border border-[#E6E9EF] bg-white text-[#82181C]">
              <Icon className="size-[22px]" strokeWidth={1.8} />
            </span>
            <span className="relative">
              <span className="block text-[11px] font-bold uppercase leading-[14px] tracking-[1.76px] text-[#82181C]">Step {i + 1}</span>
              <span className="mt-1 block text-[16px] font-bold leading-[20px] text-[#292C31]">{t}</span>
              <span className="mt-1 block text-[12px] leading-[18px] text-[#696B6F]">{d}</span>
            </span>
          </li>
        ))}
        <span className="w-px shrink-0" aria-hidden />
      </ol>
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
        {steps.map((s, i) => (
          <button
            key={s.t}
            tabIndex={-1}
            onClick={() => listRef.current?.scrollTo({ left: i * 323, behavior: "smooth" })}
            className={cn("h-1.5 rounded-full transition-all", i === active ? "w-4 bg-[#292C31]" : "w-1.5 bg-[#CDD3DD]")}
          />
        ))}
      </div>
    </section>
  );
}

function FaqTerms() {
  const rules = useProto((s) => s.rules);
  const [open, setOpen] = useState<string[]>([]);
  return (
    <section className="relative mx-4 mt-8" aria-label="FAQs and terms">
      <AccordionPrimitive.Root type="multiple" value={open} onValueChange={setOpen} className="flex flex-col gap-2 rounded-[16px] border border-[#E6E9EF] bg-gradient-to-b from-white to-[#F5F5F5] py-2">
        <AccordionRow value="faqs" title="FAQs" testId="faq">
          <AccordionPrimitive.Root type="single" collapsible className="-mx-4 border-t border-[#E6E9EF]">
            {[
              ["who", "Who can I invite?", "Friends who are new to the Airtel app and haven't made a qualifying transaction before."],
              ["earn", "How much can I earn?", `${inr(rules.referrerReward)} for each friend who qualifies, up to ${inr(rules.yearlyEarningCap)} a year. Milestone badges can add more rewards.`],
              ["friend", "What does my friend get?", `${inr(rules.friendReward)} + ${rules.friendDataBenefit} after their first recharge of ${inr(rules.minTransaction)} or more.`],
              ["download", "Does downloading the app count?", "No. Your friend needs to complete a qualifying recharge. Installing or signing up alone doesn't unlock a reward."],
              ["track", "How do I track my invites?", "Open My Referrals on this page to see who joined and which rewards are on the way."],
            ].map(([v, q, a]) => (
              <AccordionPrimitive.Item key={v} value={v} className="border-b border-[#E6E9EF] last:border-0">
                <AccordionPrimitive.Header>
                  <AccordionPrimitive.Trigger className="flex min-h-[48px] w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-semibold leading-[20px] text-[#292C31] outline-none [&[data-state=open]>img]:rotate-180">
                    <span className="flex-1">{q}</span>
                    <img src={chevronDown} alt="" className="size-5 shrink-0 opacity-70 transition-transform duration-300" />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionPrimitive.Content className="overflow-hidden text-[14px] leading-[20px] text-[#696B6F] data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <div className="px-4 pb-3">{a}</div>
                </AccordionPrimitive.Content>
              </AccordionPrimitive.Item>
            ))}
          </AccordionPrimitive.Root>
        </AccordionRow>
        <AccordionRow value="tnc" title="Terms & conditions" testId="tnc">
          <ul className="list-disc space-y-1.5 pl-4">
            <li>The programme is for friends who are new to the Airtel app.</li>
            <li>Your friend must complete a first recharge of {inr(rules.minTransaction)} or more for the offer to activate.</li>
            <li>Credit goes to the first valid referral link your friend opens.</li>
            <li>Legend is the highest milestone badge you can reach in a month.</li>
            <li>Full programme terms will be published by Airtel. Referrer: {REFERRER.first}.</li>
          </ul>
        </AccordionRow>
      </AccordionPrimitive.Root>
    </section>
  );
}

/** Figma accordion row: Bold 16/24, 16·8 padding, 24 chevron. */
function AccordionRow({ value, title, testId, children }: { value: string; title: string; testId?: string; children: ReactNode }) {
  return (
    <AccordionPrimitive.Item value={value} data-testid={testId}>
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger className="flex w-full items-center gap-2 px-4 py-2 text-left text-[16px] font-bold leading-[24px] text-[#292C31] outline-none [&[data-state=open]>img]:rotate-180">
          <span className="flex-1">{title}</span>
          <img src={chevronDown} alt="" className="size-6 shrink-0 transition-transform duration-300 ease-out" />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="overflow-hidden text-[14px] leading-[20px] text-[#696B6F] data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
        <div className="px-4 pb-3 pt-1">{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}
