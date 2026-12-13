import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Trash2, X } from "lucide-react";
import type { PlantingFieldsFragment } from "../../gql/graphql";
import { formatDay } from "../../lib/plantingAttributes";
import { iconButton } from "../ui/styles";

type Photo = PlantingFieldsFragment["photos"][number];

interface PhotoLightboxProps {
  photos: Photo[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onDelete?: (photo: Photo) => void;
}

/** Full-size photo viewer in a modal dialog. Arrow keys move between photos; Esc closes. */
export function PhotoLightbox({ photos, index, onIndexChange, onClose, onDelete }: PhotoLightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  const go = (step: number) => onIndexChange((index + step + photos.length) % photos.length);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  if (!photo) return null;
  const date = formatDay(photo.takenAt) ?? new Date(photo.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" });
  const label = `Photo ${index + 1} of ${photos.length}`;

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={label}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <img className="lightbox__image" src={photo.url} alt={photo.caption ?? label} />
      <div className="lightbox__bar">
        {photos.length > 1 && (
          <>
            <button style={iconButton} onClick={() => go(-1)} aria-label="Previous photo">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button style={iconButton} onClick={() => go(1)} aria-label="Next photo">
              <ChevronRight size={22} aria-hidden />
            </button>
          </>
        )}
        <span style={{ flex: 1 }}>
          {photo.caption && <strong>{photo.caption}. </strong>}
          <span style={{ opacity: 0.75 }}>
            {date}
            {photos.length > 1 && `, ${index + 1} of ${photos.length}`}
          </span>
        </span>
        {onDelete && (
          <button style={iconButton} onClick={() => onDelete(photo)} aria-label="Delete this photo">
            <Trash2 size={20} aria-hidden />
          </button>
        )}
        <button style={iconButton} onClick={() => ref.current?.close()} aria-label="Close photo" autoFocus>
          <X size={22} aria-hidden />
        </button>
      </div>
    </dialog>
  );
}
