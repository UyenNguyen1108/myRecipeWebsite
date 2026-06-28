import apiClient from './client';
import type { ImportedRecipe } from '@recipe-management/shared';

export const importApi = {
  fromUrl: (url: string) =>
    apiClient.post<ImportedRecipe>('/import/url', { url }).then(r => r.data),

  fromText: (text: string) =>
    apiClient.post<ImportedRecipe>('/import/text', { text }).then(r => r.data),
};
