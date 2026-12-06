import { lazy, Suspense, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ToolLayout } from '@/components/tools/ToolLayout';
import { getToolById } from '@/tools/registry';
import { useToolHistory } from '@/hooks/useToolHistory';
import { NotFoundPage } from './NotFoundPage';

const ImageTool = lazy(() => import('@/features/image/ImageTool').then((module) => ({ default: module.ImageTool })));
const PdfTool = lazy(() => import('@/features/pdf/PdfTool').then((module) => ({ default: module.PdfTool })));
const MediaTool = lazy(() => import('@/features/media/MediaTool').then((module) => ({ default: module.MediaTool })));
const TextTool = lazy(() => import('@/features/text/TextTool').then((module) => ({ default: module.TextTool })));
const DeveloperTool = lazy(() => import('@/features/developer/DeveloperTool').then((module) => ({ default: module.DeveloperTool })));
const EverydayTool = lazy(() => import('@/features/everyday/EverydayTool').then((module) => ({ default: module.EverydayTool })));

export function ToolPage() {
  const { toolId } = useParams();
  const { t } = useTranslation();
  const tool = toolId ? getToolById(toolId) : undefined;
  const { addToHistory } = useToolHistory();

  useEffect(() => {
    if (tool) addToHistory(tool.id);
  }, [addToHistory, tool]);

  if (!tool) return <NotFoundPage />;

  const renderer = {
    image: <ImageTool tool={tool} />,
    pdf: <PdfTool tool={tool} />,
    video: <MediaTool tool={tool} />,
    audio: <MediaTool tool={tool} />,
    text: <TextTool tool={tool} />,
    developer: <DeveloperTool tool={tool} />,
    everyday: tool.id === 'barcode-generator' ? <DeveloperTool tool={tool} /> : <EverydayTool tool={tool} />,
  }[tool.category];

  return (
    <ToolLayout tool={tool}>
      <Suspense fallback={<div className="skeleton h-96 w-full" role="status" aria-label={t('common.loading')} />}>
        {renderer}
      </Suspense>
    </ToolLayout>
  );
}
