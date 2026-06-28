import apiClient from './client';

export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.post<{ url: string }>('/upload', formData).then(r => r.data);
  },
};
