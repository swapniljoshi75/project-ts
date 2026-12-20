import { Plus } from 'lucide-react';

/**
 * The empty frame in the middle of the sample wall: the call to action. It is
 * the spot where the visitor's first moment will hang.
 *
 * Disabled for now: the creation flow comes next.
 */
export function EmptyFrame({ item }) {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      title="Coming soon"
      className="empty-frame absolute flex cursor-default flex-col items-center justify-center rounded-[6px] p-[14px] text-center"
      style={{ left: item.x, top: item.y, width: item.w, height: item.h }}
    >
      <span className="empty-frame-mat flex size-full flex-col items-center justify-center rounded-[3px] px-3">
        <span className="intro-cta grid size-[60px] shrink-0 place-items-center rounded-full text-white">
          <Plus size={32} strokeWidth={2.4} />
        </span>
        <span className="font-hand mt-3 text-[27px] leading-[1.05] text-[#e4502a]">
          your story
          <br />
          starts here
        </span>
        <span className="mt-3 text-[17px] leading-[1.25] font-semibold text-balance text-ink">Hang your first moment</span>
        <span className="mt-1.5 text-[11px] font-semibold tracking-[0.2em] text-ink-soft/80 uppercase">Coming soon</span>
      </span>
    </button>
  );
}
