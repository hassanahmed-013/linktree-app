const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    return null;
  }

  return { cloudName, uploadPreset };
}

export async function uploadImage(file, options = {}) {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET in .env.local'
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Image must be 5MB or smaller.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', config.uploadPreset);

  if (options.folder) {
    formData.append('folder', options.folder);
  }

  if (options.public_id) {
    formData.append('public_id', options.public_id);
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.error?.message ||
      `Cloudinary upload failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}
