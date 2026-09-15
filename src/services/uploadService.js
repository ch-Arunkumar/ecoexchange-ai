import { API_BASE_URL } from './api';

const uploadFormData = async (endpoint, file, extraParams = {}) => {
  const token = localStorage.getItem('accessToken');
  const formData = new FormData();
  formData.append('file', file);

  const queryParams = new URLSearchParams(extraParams).toString();
  const url = `${API_BASE_URL}/uploads${endpoint}${queryParams ? `?${queryParams}` : ''}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'File upload failed');
  }
  return data;
};

export const uploadService = {
  /**
   * Upload Material Image (Stored in manufacturers/company_<id>/materials/)
   */
  async uploadMaterialImage(file) {
    return await uploadFormData('/material', file);
  },

  /**
   * Upload Buyer Requirement Document (Stored in buyers/company_<id>/requirements/)
   */
  async uploadRequirementDoc(file) {
    return await uploadFormData('/requirement', file);
  },

  /**
   * Upload Profile Avatar (Stored in <role>s/company_<id>/profile/)
   */
  async uploadProfileAvatar(file) {
    return await uploadFormData('/profile', file);
  },

  /**
   * Upload Business Verification Document (Stored in <role>s/company_<id>/verification/)
   */
  async uploadVerificationDoc(file) {
    return await uploadFormData('/verification', file);
  },

  /**
   * Upload Deal Document (Stored in deals/deal_<dealId>/<subfolder>)
   */
  async uploadDealDoc(dealId, file, subfolder = 'documents') {
    return await uploadFormData(`/deal/${dealId}`, file, { subfolder });
  },

  /**
   * Delete uploaded asset
   */
  async deleteAsset(publicId) {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/uploads/${encodeURIComponent(publicId)}`, {
      method: 'DELETE',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    return await response.json();
  },
};

export default uploadService;
