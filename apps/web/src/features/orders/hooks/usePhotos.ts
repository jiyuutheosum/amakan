import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createPhotoRecord, deletePhoto, presignPhoto, uploadFileToR2 } from '../api';
import { useSessionStore } from '@/features/auth/store';

function useToken() {
  return useSessionStore((s) => s.accessToken) ?? '';
}

export function useUploadPhoto(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ file, annotation }: { file: File; annotation?: string }) => {
      const { uploadUrl, key } = await presignPhoto(token, orderId, file.type, file.name);
      await uploadFileToR2(uploadUrl, file);
      return createPhotoRecord(token, orderId, key, annotation);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', orderId] }),
  });
}

export function useDeletePhoto(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (photoId: string) => deletePhoto(token, orderId, photoId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', orderId] }),
  });
}
