require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const getCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'jn7xjzyg',
    api_key: process.env.CLOUDINARY_API_KEY || '559774928759913',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'WtMWewKo06r_AnsWqB1MGBFONyg',
  });
  return cloudinary;
};

class CloudinaryStorageService {
  /**
   * Resolve strictly structured folder path using stable database IDs
   */
  getFolder({ category, role, companyId, dealId, subfolder }) {
    const validCompId = companyId || 1;
    const isBuyer = (role || '').toLowerCase() === 'buyer';
    const rolePrefix = isBuyer ? 'buyers' : 'manufacturers';

    switch (category) {
      case 'material':
        return `manufacturers/company_${validCompId}/materials`;
      case 'requirement':
        return `buyers/company_${validCompId}/requirements`;
      case 'profile':
        return `${rolePrefix}/company_${validCompId}/profile`;
      case 'verification':
        return `${rolePrefix}/company_${validCompId}/verification`;
      case 'deal':
        return `deals/deal_${dealId || 0}/${subfolder || 'documents'}`;
      default:
        return `${rolePrefix}/company_${validCompId}/general`;
    }
  }

  /**
   * Upload a Buffer stream to Cloudinary in the specified organized folder
   */
  async uploadBuffer(buffer, { category, role, companyId, dealId, subfolder, originalname, mimetype }) {
    const folder = this.getFolder({ category, role, companyId, dealId, subfolder });
    const isPdf = mimetype === 'application/pdf' || (originalname && originalname.toLowerCase().endsWith('.pdf'));
    const resourceType = isPdf ? 'raw' : 'image';

    const uploadOptions = {
      folder,
      resource_type: resourceType,
      use_filename: true,
      unique_filename: true,
      overwrite: false,
    };

    // Apply safe visual optimization for images
    if (!isPdf) {
      uploadOptions.transformation = [
        { width: 1600, height: 1600, crop: 'limit' },
        { quality: 'auto:good' },
      ];
    }

    return new Promise((resolve, reject) => {
      const cld = getCloudinary();
      const uploadStream = cld.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error) {
          console.warn('❌ Cloudinary Upload Stream Error:', error.message);
          // Fallback to local storage
          try {
            const uploadsDir = path.join(__dirname, '..', 'uploads');
            if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
            const ext = (mimetype && mimetype.split('/')[1]) || 'jpg';
            const filename = `upload_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;
            const filepath = path.join(uploadsDir, filename);
            fs.writeFileSync(filepath, buffer);
            const localUrl = `http://localhost:5000/uploads/${filename}`;
            return resolve({
              publicId: `local_${filename}`,
              secureUrl: localUrl,
              format: ext,
              bytes: buffer.length,
              resourceType: resourceType,
              folder: 'local',
              createdAt: new Date().toISOString(),
            });
          } catch (localErr) {
            return reject(new Error(`Storage upload failed: ${error.message}`));
          }
        }
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          format: result.format || (isPdf ? 'pdf' : 'jpg'),
          bytes: result.bytes,
          resourceType: result.resource_type,
          folder: result.folder || folder,
          createdAt: result.created_at,
        });
      });

      uploadStream.end(buffer);
    });
  }

  /**
   * Upload base64 image string to Cloudinary
   */
  async uploadBase64(base64Str, { category = 'material', companyId, dealId, subfolder } = {}) {
    if (!base64Str) return null;
    if (base64Str.startsWith('http://') || base64Str.startsWith('https://')) {
      return { secureUrl: base64Str };
    }
    const folder = this.getFolder({ category, companyId, dealId, subfolder });
    try {
      const cld = getCloudinary();
      const result = await cld.uploader.upload(base64Str, {
        folder,
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true,
        transformation: [
          { width: 1600, height: 1600, crop: 'limit' },
          { quality: 'auto:good' },
        ],
      });
      return {
        publicId: result.public_id,
        secureUrl: result.secure_url,
        format: result.format,
        bytes: result.bytes,
        folder: result.folder || folder,
      };
    } catch (err) {
      console.warn('⚠️ Cloudinary base64 upload error:', err.message);
      return { secureUrl: base64Str };
    }
  }

  /**
   * Delete an asset from Cloudinary by public ID
   */
  async deleteAsset(publicId, resourceType = 'image') {
    if (!publicId) return { result: 'not_found' };
    try {
      const cld = getCloudinary();
      const result = await cld.uploader.destroy(publicId, { resource_type: resourceType });
      return result;
    } catch (err) {
      console.warn(`⚠️ Cloudinary destroy notice for publicId ${publicId}:`, err.message);
      return { result: 'error', error: err.message };
    }
  }
}

module.exports = new CloudinaryStorageService();
