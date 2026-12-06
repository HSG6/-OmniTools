import type { ToolCategory } from '@/types/tool';
import { tools } from './catalog';

export * from './catalog';
export * from './categories';

export const getToolsByCategory = (category: ToolCategory) => tools.filter((tool) => tool.category === category);

export const getToolById = (id: string) => tools.find((tool) => tool.id === id);

export const popularTools = tools.filter((tool) => tool.popular);
export const recentTools = tools.filter((tool) => tool.recent);
