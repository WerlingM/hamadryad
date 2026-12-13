import { useRef, useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";
import { useAddPlantingPhotoMutation, useDeletePlantingPhotoMutation, type PlantingFieldsFragment } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { shrinkPhoto, uploadPhoto } from "../../lib/photoUpload";
import { button, errorText, input, muted, row } from "../ui/styles";
import { PhotoLightbox } from "./PhotoLightbox";

interface PlantingPhotosProps {
  plantingId: string;
  photos: PlantingFieldsFragment["photos"];
  editable: boolean;
}

/** Thumbnail grid that opens a lightbox, and (for editors) adding photos with an optional caption. */
export function PlantingPhotos({ plantingId, photos, editable }: PlantingPhotosProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const refetch = { refetchQueries: ["PlantingDetail", "BedDetail"], awaitRefetchQueries: true };
  const [addPhoto] = useAddPlantingPhotoMutation(refetch);
  const [deletePhoto] = useDeletePlantingPhotoMutation(refetch);

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (!files.length) return;
    setError(null);
    try {
      for (const [i, file] of files.entries()) {
        setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
        const storagePath = await uploadPhoto(await shrinkPhoto(file));
        await addPhoto({ variables: { plantingId, input: { storagePath, caption: caption.trim() || null } } });
      }
      setCaption("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setProgress(null);
    }
  };

  const handleDelete = async (photo: { id: string }) => {
    if (!window.confirm("Delete this photo? This cannot be undone.")) return;
    try {
      await deletePhoto({ variables: { id: photo.id } });
      setOpen((i) => (i === null || photos.length <= 1 ? null : Math.min(i, photos.length - 2)));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <section style={{ margin: "16px 0" }}>
      <h3 style={{ margin: "0 0 4px" }}>Photos</h3>
      {photos.length === 0 && <p style={muted}>No photos yet.</p>}
      {photos.length > 0 && (
        <div className="photo-grid">
          {photos.map((photo, i) => (
            <button key={photo.id} className="photo-grid__item" onClick={() => setOpen(i)} aria-label={photo.caption ?? `Photo ${i + 1}`}>
              <img src={photo.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {editable && (
        <div style={{ ...row, marginTop: "8px" }}>
          <input
            style={{ ...input, marginTop: 0, flex: 1, minWidth: 0 }}
            placeholder="Caption (optional)"
            aria-label="Caption for new photos"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={500}
          />
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
          <button style={button} onClick={() => fileRef.current?.click()} disabled={!!progress}>
            <ImagePlus size={16} aria-hidden />
            {progress ?? "Add photos"}
          </button>
        </div>
      )}
      {error && <p style={errorText}>{error}</p>}
      {open !== null && (
        <PhotoLightbox
          photos={photos}
          index={open}
          onIndexChange={setOpen}
          onClose={() => setOpen(null)}
          onDelete={editable ? handleDelete : undefined}
        />
      )}
    </section>
  );
}
