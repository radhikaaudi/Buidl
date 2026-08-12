'use client';

import { InteractiveTravelCard } from '@/components/ui/3d-card';

/**
 * Demo route for the 3D tilt card: /demo/3d-card
 *
 * Kept as its own page rather than dropped into the landing page — the card is
 * a travel card, and the landing page sells invoice collections. See the notes
 * in the integration summary for where this pattern does and does not fit.
 *
 * `perspective` on the wrapper is required, not decorative: without it the tilt
 * renders as a flat skew instead of a rotation in depth.
 */
export default function InteractiveTravelCardDemo() {
  return (
    <div className="flex min-h-[30rem] w-full items-center justify-center bg-background p-8">
      <div style={{ perspective: '1000px' }}>
        <InteractiveTravelCard
          title="Sapa Valley"
          subtitle="Vietnam"
          imageUrl="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=2074&auto=format&fit=crop"
          actionText="Book your trip"
          href="https://en.wikipedia.org/wiki/Sa_Pa"
          onActionClick={() => {
            alert('This action can be customized via the onActionClick prop.');
          }}
        />
      </div>
    </div>
  );
}
