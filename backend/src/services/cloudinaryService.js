import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  if (!cloudName || !apiKey || !apiSecret) return false;
  if (
    cloudName === 'your_cloud_name' ||
    apiKey === 'your_api_key' ||
    apiSecret === 'your_api_secret'
  ) {
    return false;
  }
  return true;
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

function uploadBuffer(fileBuffer, folder = 'cloud-wardrobe/listings') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(fileBuffer);
  });
}

export async function uploadListingImages(files = []) {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary image upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.',
      503
    );
  }

  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError('At least one image file is required.', 400);
  }

  configureCloudinary();
  const uploads = await Promise.all(files.map((file) => uploadBuffer(file.buffer)));
  return uploads;
}

export async function deleteCloudinaryImages(publicIds = []) {
  const validIds = (publicIds || []).filter((id) => typeof id === 'string' && id.trim().length > 0);
  if (!validIds.length || !isCloudinaryConfigured()) {
    return { deleted: 0, skipped: true };
  }

  configureCloudinary();
  await Promise.allSettled(validIds.map((id) => cloudinary.uploader.destroy(id)));
  return { deleted: validIds.length, skipped: false };
}
