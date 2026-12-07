import { File as ExpoFile } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';
import { Platform } from 'react-native';

export function appendImageAsset(
  form: FormData,
  fieldName: string,
  asset: ImagePickerAsset,
  fallbackFileName: string,
): void {
  const fileName = asset.fileName ?? fallbackFileName;

  if (Platform.OS === 'web') {
    if (!asset.file) {
      throw new Error('No se pudo leer la imagen seleccionada.');
    }
    form.append(fieldName, asset.file, fileName);
    return;
  }

  form.append(fieldName, new ExpoFile(asset.uri), fileName);
}
