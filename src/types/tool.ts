export type ToolCategory = 'image' | 'pdf' | 'video' | 'audio' | 'text' | 'developer' | 'everyday';

export type PrivacyLabel = 'local' | 'server' | 'external';

export type ToolDefinition = {
  id: string;
  category: ToolCategory;
  icon: string;
  keywords: string[];
  accept?: string;
  mimeTypes?: string[];
  multiple?: boolean;
  privacy?: PrivacyLabel;
  popular?: boolean;
  recent?: boolean;
};

export type ToolCategoryDefinition = {
  id: ToolCategory;
  route: string;
  icon: string;
  color: string;
};

export type ToolResultFile = {
  name: string;
  blob: Blob;
  size: number;
  type: string;
};

export type ProcessingState = 'idle' | 'processing' | 'success' | 'error';
