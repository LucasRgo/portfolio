import { AuditScene } from '@/components/scenes/AuditScene'
import { BookingScene } from '@/components/scenes/BookingScene'
import { DetectionScene } from '@/components/scenes/DetectionScene'
import { GrowthflixScene } from '@/components/scenes/GrowthflixScene'
import { OiThaisaScene } from '@/components/scenes/OiThaisaScene'
import { QualityScene } from '@/components/scenes/QualityScene'
import type { SceneProps } from '@/components/scenes/Scene'
import type { IllustrationId } from '@/content/types'

const MAP: Record<IllustrationId, (props: SceneProps) => React.JSX.Element> = {
  oithaisa: OiThaisaScene,
  qualityia: QualityScene,
  growthflix: GrowthflixScene,
  pipeline: AuditScene,
  booking: BookingScene,
  detection: DetectionScene,
}

export function Illustration({ id, active }: { id: IllustrationId; active?: boolean }) {
  const Comp = MAP[id]
  return <Comp active={active} />
}
