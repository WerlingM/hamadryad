import { useRef, useState, type ChangeEvent } from "react";
import { useImportParcelMutation } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";

const MAX_BYTES = 5 * 1024 * 1024;

/**
 * File picking and upload for a home's lot boundary. Render `fileInput` somewhere in the tree,
 * then call `choose()` from any button or menu item to open the file dialog.
 */
export function useParcelImport(homeId: string) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [importParcel, { loading }] = useImportParcelMutation();

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    setError(null);

    if (file.size > MAX_BYTES) {
      setError("That file is larger than 5 MB. Parcel boundaries are usually much smaller.");
      return;
    }
    try {
      await importParcel({ variables: { homeId, geoJson: await file.text() } });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept=".geojson,.json,application/geo+json,application/json"
      onChange={handleFile}
      hidden
    />
  );

  return { fileInput, choose: () => inputRef.current?.click(), loading, error };
}
