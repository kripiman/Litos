import { Badge } from '@/components/ui/badge';
import {
  CLASSIFICATION_LABELS,
  type Classification,
  type RockStatus,
  STATUS_LABELS,
} from '@/features/catalog/rock';

const CLASSIFICATION_DOTS: Record<Classification, string> = {
  ignea: 'bg-igneous',
  sedimentaria: 'bg-sedimentary',
  metamorfica: 'bg-metamorphic',
};

export function ClassificationLabel({ classification }: { classification: Classification }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`size-2.5 shrink-0 rounded-full ${CLASSIFICATION_DOTS[classification]}`}
      />
      {CLASSIFICATION_LABELS[classification]}
    </span>
  );
}

export function StatusBadge({ status }: { status: RockStatus }) {
  return (
    <Badge variant={status === 'activa' ? 'secondary' : 'outline'}>
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${status === 'activa' ? 'bg-primary' : 'bg-muted-foreground'}`}
      />
      {STATUS_LABELS[status]}
    </Badge>
  );
}
