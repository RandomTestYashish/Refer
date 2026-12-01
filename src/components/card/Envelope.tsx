import { motion } from "framer-motion";
import envShadow from "@/assets/card/env-shadow.png";
import envLogo from "@/assets/card/env-logo.png";
import envFlap from "@/assets/card/env-flap.svg";
import envFold1 from "@/assets/card/env-fold1.svg";
import envFold2 from "@/assets/card/env-fold2.svg";

/**
 * The invitation envelope from the Figma "sending" modal (137.6 × 152.3 container).
 * Animated: the envelope drops in, the flap opens, and the Airtel app tile rises out of it.
 */
export function Envelope({ animate = true }: { animate?: boolean }) {
  const t = (d: number) => (animate ? { delay: d, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } : { duration: 0 });
  return (
    <motion.div
      className="relative h-[152.27px] w-[137.59px]"
      initial={animate ? { y: -24, opacity: 0, scale: 0.9 } : false}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={t(0)}
      aria-hidden
    >
      <img src={envShadow} alt="" className="absolute left-[-7.34px] top-[129.34px] h-[47.7px] w-[152.27px] max-w-none" />
      {/* Back of the envelope */}
      <div className="absolute left-0 top-[60.54px] h-[91.73px] w-[137.59px] rounded-[6.42px] border-[0.46px] border-[#EADFD3] bg-[#FFFCF8] shadow-[0_4.59px_13.76px_rgba(73,32,20,0.12)]" />
      {/* Flap — opens upward */}
      <motion.div
        className="absolute left-0 top-[9.17px] h-[51.37px] w-[137.59px] origin-bottom"
        initial={animate ? { scaleY: -1 } : false}
        animate={{ scaleY: 1 }}
        transition={t(0.35)}
      >
        <div className="absolute inset-[2.68%_0.67%_0_0.67%]"><img src={envFlap} alt="" className="block size-full max-w-none" /></div>
      </motion.div>
      {/* Airtel app tile rising out */}
      <motion.img
        src={envLogo}
        alt=""
        className="absolute left-[8.94px] top-[32.1px] h-[114.66px] w-[115.12px] max-w-none"
        initial={animate ? { y: 40 } : false}
        animate={{ y: [40, 0, 4, 0] }}
        transition={animate ? { delay: 0.6, duration: 0.9, times: [0, 0.6, 0.8, 1] } : { duration: 0 }}
      />
      {/* Front folds */}
      <div className="absolute inset-[53.01%_0_0_0]">
        <div className="absolute inset-[-0.47%_-0.17%_-0.32%_-0.17%]"><img src={envFold1} alt="" className="block size-full max-w-none" /></div>
      </div>
      <div className="absolute inset-[73.49%_0_1.2%_0]">
        <div className="absolute inset-[-0.6%_-0.11%]"><img src={envFold2} alt="" className="block size-full max-w-none" /></div>
      </div>
    </motion.div>
  );
}
