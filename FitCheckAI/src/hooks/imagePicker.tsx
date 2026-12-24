import { useState } from "react";
import * as ImagePicker from "expo-image-picker";

export function useImagePick() {
  const [imageUri, setImageUri] = useState<string | null>(null);

  /** Opens the gallery. Returns the picked image URI, or null if cancelled. */
  const pickImage = async (): Promise<string | null> => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });

    if (result.canceled) return null;
    const uri = result.assets[0].uri;
    setImageUri(uri);
    return uri;
  };

  return { imageUri, pickImage };
}
