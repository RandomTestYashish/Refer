import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookUser, EyeOff, Link2, Loader2, Lock, Settings, ShieldCheck } from "lucide-react";
import backIcon from "@/assets/card/back-plain.svg";
import userX from "@/assets/card/user-x.svg";
import { AppBar, Screen, ScreenBody, ScreenFooter } from "@/components/app/primitives";
import { Button } from "@/components/ui/button";
import { useProto } from "@/store/useProto";

export function PermissionScreen({ params }: { params?: Record<string, string> }) {
  const scenario = useProto((s) => s.scenario);
  const setGranted = useProto((s) => s.setContactsGranted);
  const replace = useProto((s) => s.replace);
  const navigate = useProto((s) => s.navigate);
  const [dialog, setDialog] = useState(false);
  const [denied, setDenied] = useState(params?.state === "denied");
  const [opening, setOpening] = useState(false);

  const allow = () => {
    setDialog(false);
    if (scenario.contacts === "deny") {
      setDenied(true);
      return;
    }
    setGranted(true);
    replace("a_contacts");
  };

  if (denied)
    return (
      <Screen>
        {/* Figma "04b Contacts access denied" */}
        <header className="grid h-[72px] shrink-0 grid-cols-[40px_1fr_40px] items-center gap-3 bg-white px-4">
          <button onClick={() => useProto.getState().back()} aria-label="Back" className="flex size-10 items-center justify-center rounded-full active:scale-90 active:bg-black/5">
            <img src={backIcon} alt="" className="size-6" />
          </button>
          <h1 className="text-center text-[20px] font-bold leading-[22px] text-[#292C31]">Invite friends</h1>
          <span aria-hidden />
        </header>
        <div className="flex min-h-0 flex-1 flex-col" data-testid="contacts-denied">
          <div className="flex flex-1 flex-col items-center justify-center px-7 text-center">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 20 }}
              className="mb-5 flex size-[76px] items-center justify-center rounded-full bg-[#FFF0B8]"
            >
              <motion.img src={userX} alt="" className="size-9" animate={{ rotate: [0, -8, 8, -4, 0] }} transition={{ delay: 0.3, duration: 0.6 }} />
            </motion.div>
            <h2 className="text-[24px] font-bold leading-[32px] text-[#2A2D32]">Contacts access denied</h2>
            <p className="mt-2 w-[319px] text-[14px] leading-[21px] text-[#696B6F]">
              Airtel can't see your contacts, so we can't show them here. You can turn access on in Settings, or share your invite link manually instead.
            </p>
          </div>
          <div className="flex flex-col gap-2 px-5 pb-[34px]">
            <motion.button
              whileTap={{ scale: 0.985 }}
              disabled={opening}
              onClick={() => {
                setOpening(true);
                setTimeout(() => {
                  setOpening(false);
                  setGranted(true);
                  replace("a_contacts");
                }, 900);
              }}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-[16px] border border-black bg-black text-[14px] font-medium leading-[16px] text-white"
            >
              {opening && <Loader2 className="size-4 animate-spin" />}
              {opening ? "Opening Settings…" : "Open Settings"}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.985 }}
              onClick={() => navigate("a_preview", { mode: "manual" })}
              className="flex h-14 w-full items-center justify-center rounded-[16px] border border-[#E6E9EF] bg-white text-[14px] font-medium leading-[16px] text-[#485B76]"
            >
              Share link manually
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.985 }}
              onClick={() => useProto.getState().back()}
              className="flex h-12 w-full items-center justify-center rounded-[12px] border border-[#E6E9EF] bg-white text-[14px] font-medium leading-[16px] text-[#485B76]"
            >
              Not now
            </motion.button>
          </div>
        </div>
      </Screen>
    );

  return (
    <Screen>
      <AppBar title="Invite friends" />
      <ScreenBody className="px-6">
        <div className="flex flex-col items-center pt-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative mb-6 flex size-[120px] items-center justify-center rounded-[36px] bg-airtel-red-soft"
          >
            <BookUser className="size-14 text-airtel-red" strokeWidth={1.6} />
            <motion.span
              className="absolute -right-2 -top-2 flex size-10 items-center justify-center rounded-full bg-white shadow-card"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            >
              <ShieldCheck className="size-5 text-airtel-success" />
            </motion.span>
          </motion.div>
          <h2 className="text-title">Find friends faster</h2>
          <p className="mt-2 text-[14px] leading-[21px] text-airtel-sub">
            Allow access to your contacts so you can pick who to invite. You choose exactly who receives an invitation.
          </p>
        </div>
        <ul className="mt-7 space-y-4">
          {[
            { icon: Lock, t: "Private by design", d: "Contacts stay on your phone and are only used to send invites you choose." },
            { icon: EyeOff, t: "No automatic messages", d: "We never message anyone without your confirmation." },
            { icon: Settings, t: "Change any time", d: "Turn access off from your phone's settings whenever you like." },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-airtel-surface">
                <Icon className="size-[18px]" />
              </span>
              <span>
                <span className="block text-[14px] font-semibold">{t}</span>
                <span className="block text-[13px] leading-[18px] text-airtel-sub">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </ScreenBody>
      <ScreenFooter className="space-y-2">
        <Button size="lg" block onClick={() => setDialog(true)}>
          Allow contacts
        </Button>
        <Button size="lg" block variant="outline" onClick={() => navigate("a_preview", { mode: "manual" })}>
          <Link2 /> Continue without contacts
        </Button>
      </ScreenFooter>

      {/* Simulated OS permission prompt */}
      <AnimatePresence>
        {dialog && (
          <motion.div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              role="alertdialog"
              aria-label="Allow Airtel to access your contacts?"
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-[270px] overflow-hidden rounded-[14px] bg-[#F2F2F2]/95 text-center backdrop-blur-xl"
            >
              <div className="px-4 pb-4 pt-5">
                <p className="text-[16px] font-semibold leading-[21px]">“Airtel” Would Like to Access Your Contacts</p>
                <p className="mt-1.5 text-[13px] leading-[17px] text-[#3C3C43]">So you can choose friends to invite to Airtel Refer & Earn.</p>
              </div>
              <div className="grid grid-cols-2 border-t border-black/15 text-[16px]">
                <button className="border-r border-black/15 py-3 text-[#0A7AFF] active:bg-black/5" onClick={() => { setDialog(false); setDenied(true); }}>
                  Don't Allow
                </button>
                <button className="py-3 font-semibold text-[#0A7AFF] active:bg-black/5" onClick={allow}>
                  Allow
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Screen>
  );
}
