import { Cloud, HardDriveDownload, Globe2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { PrivacyLabel } from '@/types/tool';
import { Badge } from './Badge';

export function PrivacyBadge({ label = 'local' }: { label?: PrivacyLabel }) {
  const { t } = useTranslation();
  const Icon = label === 'server' ? Cloud : label === 'external' ? Globe2 : HardDriveDownload;
  return (
    <Badge className="gap-1.5 font-medium">
      <Icon className="size-3.5" aria-hidden="true" />
      {t(`privacy.${label}`)}
    </Badge>
  );
}
