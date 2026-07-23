import { useState, type FormEvent } from 'react';
import { useDeletePhoto, useUploadPhoto } from '../../hooks/usePhotos';
import type { OrderPhotoRecord } from '../../api';

interface PhotoAnnotationProps {
  orderId: string;
  photos: OrderPhotoRecord[];
}

/** Photo + free-text annotation upload — never an inventory/materials system, just a visual reference log. */
export function PhotoAnnotation({ orderId, photos }: PhotoAnnotationProps) {
  const [file, setFile] = useState<File | null>(null);
  const [annotation, setAnnotation] = useState('');
  const uploadMutation = useUploadPhoto(orderId);
  const deleteMutation = useDeletePhoto(orderId);

  function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    uploadMutation.mutate(
      { file, annotation: annotation || undefined },
      { onSuccess: () => { setFile(null); setAnnotation(''); } },
    );
  }

  return (
    <section className="flex flex-col gap-md">
      <h2 className="text-lg font-semibold text-ink-800">Photos</h2>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-sm">
          {photos.map((photo) => (
            <div key={photo.id} className="flex flex-col gap-xs rounded-md border border-cream-300 bg-cream-50 p-sm">
              <img
                src={photo.url}
                alt={photo.annotation ?? 'Order photo'}
                className="aspect-square w-full rounded-sm object-cover"
              />
              {photo.annotation && <p className="text-xs text-ink-600">{photo.annotation}</p>}
              <button
                type="button"
                onClick={() => deleteMutation.mutate(photo.id)}
                className="text-xs font-semibold text-danger-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleUpload} className="flex flex-col gap-xs">
        <label htmlFor="photo-file" className="text-sm font-semibold text-ink-800">
          Add a photo
        </label>
        <input
          id="photo-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <input
          type="text"
          aria-label="Annotation"
          placeholder="Annotation (optional)"
          value={annotation}
          onChange={(e) => setAnnotation(e.target.value)}
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-sm text-ink-900"
        />
        <button
          type="submit"
          disabled={!file || uploadMutation.isPending}
          className="rounded-md bg-terracotta-500 px-md py-sm text-sm font-semibold text-cream-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploadMutation.isPending ? 'Uploading…' : 'Upload'}
        </button>
        {uploadMutation.isError && (
          <p role="alert" className="text-sm text-danger-700">
            Upload failed. Try again.
          </p>
        )}
      </form>
    </section>
  );
}
