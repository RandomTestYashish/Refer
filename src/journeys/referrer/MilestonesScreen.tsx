import { useEffect, useState } from "react";
import { AppBar, Screen, ScreenBody, ScreenFooter } from "@/components/app/primitives";
import { MilestoneHero, TIER_TINT, useDefaultTier } from "@/components/refer/MilestoneHero";
import { Button } from "@/components/ui/button";
import { useStartInvite } from "@/components/refer/ContactsPrompt";

/** A03 — Milestones: the featured badge on its own colour tint, with the badge shelf (no tiles). */
export function MilestonesScreen() {
  const startInvite = useStartInvite();
  const defaultTier = useDefaultTier();
  const [tier, setTier] = useState(defaultTier);
  useEffect(() => setTier(defaultTier), [defaultTier]);

  return (
    <Screen>
      <div style={{ backgroundColor: TIER_TINT[tier].top, transition: "background-color 0.5s" }}>
        <AppBar title="Milestones" transparent />
      </div>
      <ScreenBody className="pb-6">
        <MilestoneHero tier={tier} onTier={setTier} />
      </ScreenBody>
      <ScreenFooter>
        <Button size="lg" block onClick={startInvite}>
          Invite Friends
        </Button>
      </ScreenFooter>
    </Screen>
  );
}
