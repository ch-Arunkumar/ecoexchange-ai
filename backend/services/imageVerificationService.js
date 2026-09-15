const materialClassifier = require('./materialClassifier');

class ImageVerificationService {
  async verifyMaterialImage({
    materialType = '',
    wasteCategory = '',
    images = [],
    fileName = '',
    mimeType = '',
    imageBase64 = null,
  }) {
    let rawList = Array.isArray(images) && images.length > 0
      ? images
      : (fileName || imageBase64 ? [{ fileName, mimeType, base64: imageBase64 }] : []);

    const result = await materialClassifier.verify({
      declaredMaterial: materialType,
      declaredCategory: wasteCategory,
      images: rawList,
    });

    // Translate canonical statuses for existing components & backward compatibility
    let legacyStatus = 'VERIFIED';
    if (result.verificationStatus === 'MATCH') {
      legacyStatus = 'VERIFIED';
    } else if (result.verificationStatus === 'MISMATCH' || result.verificationStatus === 'INCONSISTENT_IMAGES') {
      legacyStatus = 'MISMATCH';
    } else if (result.verificationStatus === 'UNCERTAIN' || result.verificationStatus === 'MANUAL_REVIEW_REQUIRED') {
      legacyStatus = 'REVIEW_REQUIRED';
    } else if (result.verificationStatus === 'UNABLE_TO_VERIFY') {
      legacyStatus = 'UNABLE_TO_VERIFY';
    }

    return {
      declaredMaterial: result.declaredMaterial,
      declaredCategory: result.declaredCategory,
      detectedFamily: result.detectedFamily,
      detectedMaterial: result.detectedMaterial,
      detected_material: result.detectedMaterial,
      detectedCategory: result.detectedFamily,
      materialCategory: result.detectedFamily,
      confidence: result.confidence,
      verification_confidence: result.confidence,
      verificationStatus: legacyStatus,
      verification_status: legacyStatus,
      rawVerificationStatus: result.verificationStatus,
      topPredictions: result.topPredictions,
      requiresManualReview: result.requiresManualReview,
      observations: result.reason,
      reason: result.reason,
      modelVersion: result.modelVersion,
      imagesAnalyzed: result.imagesAnalyzed,
      isMatch: result.isMatch,
      errorCode: result.verificationStatus === 'INCONSISTENT_IMAGES' ? 'CONFLICTING_IMAGES' : 'IMAGE_ANALYSIS_SUCCESS',
      systemLabel: `AI-assisted material verification (${result.modelVersion})`,
    };
  }
}

module.exports = new ImageVerificationService();
