export const CLOUDINARY_CLOUD_NAME = 'diyov4di0';
export const CLOUDINARY_UPLOAD_PRESET = 'naturesnap_upload';

export const uploadToCloudinary = async (photoUri) => {
  const formData = new FormData();
  formData.append('file', {
    uri: photoUri,
    type: 'image/jpeg',
    name: 'find.jpg',
  });
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) throw new Error('Upload fehlgeschlagen');
  const data = await res.json();
  return data.secure_url; // z.B. https://res.cloudinary.com/...........
};