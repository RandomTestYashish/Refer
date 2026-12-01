import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { create } from "zustand";
import { CONTACTS } from "@/domain/data";
import { useProto } from "@/store/useProto";
import { haptic } from "@/lib/device";
import { Envelope } from "./Envelope";
import { InitialAvatar } from "./people";
import checkIcon from "@/assets/card/check.svg";

type Phase = "idle" | "sending" | "sent";

/** Sending → sent modal shown over the Refer page after friends are picked on Select Contacts. */
export const useInviteSent = create<{ phase: Phase; ids: string[]; start: (ids: string[]) => void; set: (p: Phase) => void }>((set) => ({
  phase: "idle",
  ids: [],
  start: (ids) => set({ phase: "sending", ids }),
  set: (phase) => set({ phase }),
}));

const SEND_MS = 1900;

export function friendList(ids: string[]) {
  const names = ids.map((id) => CONTACTS.find((c) => c.id === id)?.name.split(" ")[0] ?? "Your friend");
  if (names.length <= 1) return names[0] ?? "Your friend";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Figma: 343 × 500 card, radius 24, bluegrey-50 stroke, grey→white wash. */
function ModalCard({ children, testId }: { children: React.ReactNode; testId: string }) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      data-testid={testId}
      initial={{ y: 24, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 16, opacity: 0, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 340, damping: 30 }}
      className="relative h-[500px] w-[343px] overflow-hidden rounded-[24px] border border-[#F0F4F9]"
      style={{ backgroundImage: "linear-gradient(178.58deg, #E9EBEE 29.43%, #FFFFFF 47.77%)" }}
    >
      {children}
    </motion.div>
  );
}

export function InviteSentOverlay({ onInviteMore }: { onInviteMore: () => void }) {
  const { phase, ids, set } = useInviteSent();
  const navigate = useProto((s) => s.navigate);

  useEffect(() => {
    if (phase !== "sending") return;
    const t = setTimeout(() => {
      haptic([10, 40, 10]);
      set("sent");
    }, SEND_MS);
    return () => clearTimeout(t);
  }, [phase, set]);

  const close = () => set("idle");
  const people = ids.map((id) => CONTACTS.find((c) => c.id === id)).filter(Boolean) as typeof CONTACTS;

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          key="scrim"
          className="absolute inset-0 z-[60] flex items-center justify-center bg-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => phase === "sent" && e.target === e.currentTarget && close()}
        >
          <AnimatePresence mode="wait">
            {phase === "sending" ? (
              <ModalCard key="sending" testId="invite-sending">
                <div className="absolute left-[94.68px] top-[164.81px] flex h-[155.94px] w-[153.64px] flex-col items-center pt-[3.67px]">
                  <Envelope />
                </div>
                <motion.p
                  className="absolute inset-x-0 top-[360px] text-center text-[14px] leading-[20px] text-[#696B6F]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  aria-live="polite"
                >
                  Sending your invite…
                </motion.p>
              </ModalCard>
            ) : (
              <ModalCard key="sent" testId="invite-sent">
                {/* Success badge */}
                <motion.div
                  className="absolute left-[120px] top-[54px] flex size-[104px] items-center justify-center rounded-full bg-[#0F7033] drop-shadow-[0_14px_15px_rgba(22,131,74,0.35)]"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18 }}
                >
                  <motion.img src={checkIcon} alt="" className="size-14" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: "spring", stiffness: 500, damping: 16 }} />
                </motion.div>

                <div className="absolute inset-x-4 top-[202px] flex flex-col items-center">
                  <div className="flex h-10 items-start" aria-hidden>
                    {people.slice(0, 4).map((c, i) => (
                      <motion.span key={c.id} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.06 }} style={{ marginLeft: i ? -8 : 0 }}>
                        <InitialAvatar id={c.id} name={c.name} size={40} ring className="text-[14.4px]" />
                      </motion.span>
                    ))}
                  </div>
                  <h2 className="mt-[28px] text-center text-[28px] font-bold leading-[36px] text-[#2A2D32]">Invitation sent!</h2>
                  <p className="mt-2 w-[311px] text-center text-[14px] leading-[22px] text-[#696B6F]">
                    {friendList(ids)} will get your invite. Sent by SMS from Airtel with your personal link.
                    {people.length > 1 ? " Each friend gets their own message." : ""}
                  </p>
                </div>

                <div className="absolute left-5 top-[400px] flex w-[303px] flex-col items-center">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      close();
                      navigate("a_dashboard");
                    }}
                    className="flex h-10 w-full items-center justify-center rounded-[12px] border border-black bg-black text-[14px] font-medium leading-[16px] text-white"
                    data-testid="track-referrals"
                  >
                    Track in My Referrals
                  </motion.button>
                  <button
                    onClick={() => {
                      close();
                      onInviteMore();
                    }}
                    className="mt-4 h-5 text-[14px] font-medium leading-[16px] text-[#075EE8] active:opacity-60"
                  >
                    Invite more friends
                  </button>
                </div>
              </ModalCard>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
