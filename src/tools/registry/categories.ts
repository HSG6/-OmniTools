import type { ToolCategory, ToolCategoryDefinition } from '@/types/tool';

export const categories: ToolCategoryDefinition[] = [
  { id: 'image', route: 'image', icon: 'Image', color: 'bg-emerald-100 text-emerald-700' },
  { id: 'pdf', route: 'pdf', icon: 'FileText', color: 'bg-rose-100 text-rose-700' },
  { id: 'video', route: 'video', icon: 'Video', color: 'bg-violet-100 text-violet-700' },
  { id: 'audio', route: 'audio', icon: 'AudioLines', color: 'bg-amber-100 text-amber-700' },
  { id: 'text', route: 'text', icon: 'AlignLeft', color: 'bg-sky-100 text-sky-700' },
  { id: 'developer', route: 'developer', icon: 'Code2', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'everyday', route: 'everyday', icon: 'Calculator', color: 'bg-teal-100 text-teal-700' },
];

export const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category])) as Record<
  ToolCategory,
  ToolCategoryDefinition
>;
