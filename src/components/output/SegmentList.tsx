// src/components/output/SegmentList.tsx — פרומפט Seedance אחד לכל קליפ (§7.2)

import type { Segment } from "../../lib/compose";
import CopyBlock from "./CopyBlock";

export default function SegmentList({ segments }: { segments: Segment[] }) {
  return (
    <div>
      {segments.map((seg) => (
        <CopyBlock
          key={seg.index}
          title={`🎬 קליפ ${seg.index + 1}/${segments.length} · ${seg.durationSec}s · ${seg.covers}`}
          text={seg.prompt}
        />
      ))}
    </div>
  );
}
