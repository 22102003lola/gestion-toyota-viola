import { SEMAFORO_BG, SEMAFORO_EMOJI } from "@/lib/utils/semaforo";
import type { SemaforoColor } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Semaforo({ color }: { color: SemaforoColor | null }) {
  if (!color) {
    return <span className="text-neutral-400">—</span>;
  }
  return (
    <span
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full text-sm",
        SEMAFORO_BG[color]
      )}
      title={color}
    >
      {SEMAFORO_EMOJI[color]}
    </span>
  );
}
