import cloudinary from '../config/cloudinary';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

export interface ImageUploadResult {
  url: string;
  publicId: string;
}

export interface DeleteResult {
  success: boolean;
  publicId: string;
}

/**
 * Cloudinary Service - Handles all Cloudinary operations
 * 
 * Architecture: Service layer only
 * - Controllers call this service
 * - Repositories never call this
 * - Business logic stays in services
 */
export const cloudinaryService = {
  /**
   * Upload a single image to Cloudinary
   * @param buffer - Buffer from multer memoryStorage
   * @param folder - Cloudinary folder path
   * @returns Promise with url and publicId
   */
  async uploadImage(buffer: Buffer, folder = 'products'): Promise<ImageUploadResult> {
    try {
      logger.info('Uploading image to Cloudinary', { folder });

      const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [
              { quality: 'auto:good' },
              { fetch_format: 'auto' },
            ],
          },
          (error, result) => {
            if (error || !result) {
              return reject(error);
            }
            resolve(result);
          }
        );

        stream.end(buffer);
      });

      logger.info('Image uploaded successfully', { 
        publicId: result.public_id,
        url: result.secure_url 
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (error) {
      logger.error('Cloudinary upload failed', { error });
      throw new AppError(500, 'Failed to upload image');
    }
  },

  /**
   * Upload multiple images to Cloudinary
   * @param buffers - Array of buffers
   * @param folder - Cloudinary folder path
   * @returns Promise with array of upload results
   */
  async uploadImages(buffers: Buffer[], folder = 'products'): Promise<ImageUploadResult[]> {
    try {
      logger.info('Uploading multiple images', { count: buffers.length, folder });

      const results = await Promise.all(
        buffers.map((buffer) => this.uploadImage(buffer, folder))
      );

      logger.info('Multiple images uploaded successfully', { count: results.length });
      return results;
    } catch (error) {
      logger.error('Multiple image upload failed', { error });
      throw new AppError(500, 'Failed to upload images');
    }
  },

  /**
   * Delete a single image from Cloudinary
   * @param publicId - Cloudinary public ID
   * @returns Promise with delete result
   */
  async deleteImage(publicId: string): Promise<DeleteResult> {
    try {
      logger.info('Deleting image from Cloudinary', { publicId });

      const result = await cloudinary.uploader.destroy(publicId);

      logger.info('Image deleted successfully', { publicId, result });

      return {
        success: result.result === 'ok',
        publicId,
      };
    } catch (error) {
      logger.error('Cloudinary delete failed', { publicId, error });
      // Don't throw - allow operation to continue even if deletion fails
      return {
        success: false,
        publicId,
      };
    }
  },

  /**
   * Delete multiple images from Cloudinary
   * @param publicIds - Array of Cloudinary public IDs
   * @returns Promise with array of delete results
   */
  async deleteImages(publicIds: string[]): Promise<DeleteResult[]> {
    try {
      if (publicIds.length === 0) {
        return [];
      }

      logger.info('Deleting multiple images', { count: publicIds.length });

      const deleteResults = await Promise.all(
        publicIds.map((publicId) => this.deleteImage(publicId))
      );

      const failedDeletions = deleteResults.filter((r) => !r.success);
      if (failedDeletions.length > 0) {
        logger.warn('Some image deletions failed', { failedDeletions });
      }

      return deleteResults;
    } catch (error) {
      logger.error('Multiple image deletion failed', { error });
      // Return partial results
      return publicIds.map(publicId => ({
        success: false,
        publicId,
      }));
    }
  },
};