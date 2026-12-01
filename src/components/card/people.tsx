import { initials } from "@/domain/data";
import { cn } from "@/lib/utils";
import avatarAnkit from "@/assets/card/avatar-ankit.png";
import avatarPriya from "@/assets/card/avatar-priya.png";
import avatarRahul from "@/assets/card/avatar-rahul.png";
import suggestPhoto from "@/assets/card/suggest-photo.png";

/** Initial-avatar colours from the Figma "Select Contacts" frame, one per contact. */
export const AVATAR_TINT: Record<string, { bg: string; fg: string }> = {
  c_rahul: { bg: "#FAE9E5", fg: "#8E3E29" },
  c_priya: { bg: "#FAE5F3", fg: "#8E296D" },
  c_ankit: { bg: "#E5F0FA", fg: "#295C8E" },
  c_neha: { bg: "#F3E5FA", fg: "#6D298E" },
  c_rohan: { bg: "#E5FAF0", fg: "#298E5C" },
  c_sneha: { bg: "#FAF3E5", fg: "#8E6D29" },
};
const FALLBACK = { bg: "#F0F4F9", fg: "#485B76" };

/** Photos used in the Figma "My Referrals" and "Suggested connections" lists. */
export const AVATAR_PHOTO: Record<string, string> = {
  c_ankit: avatarAnkit,
  c_priya: avatarPriya,
  c_rahul: avatarRahul,
};
export const SUGGEST_PHOTO = suggestPhoto;

/** Round initials avatar (Figma: 44px, Semi Bold 15.84 / 40px, 14.4). */
export function InitialAvatar({ id, name, size = 44, className, ring }: { id: string; name: string; size?: number; className?: string; ring?: boolean }) {
  const t = AVATAR_TINT[id] ?? FALLBACK;
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold", ring && "shadow-[0_0_0_3px_white]", className)}
      style={{ width: size, height: size, background: t.bg, color: t.fg, fontSize: size * 0.36, lineHeight: 1 }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

/** Photo when the design has one for this person, initials otherwise. */
export function PersonAvatar({ id, name, size = 36 }: { id: string; name: string; size?: number }) {
  const src = AVATAR_PHOTO[id];
  if (src) return <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  return <InitialAvatar id={id} name={name} size={size} />;
}
