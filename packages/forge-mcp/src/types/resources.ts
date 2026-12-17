import { Resource } from '@modelcontextprotocol/server';

export interface ForgeResource extends Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface TemplateContext {
  [key: string]: any;
}
