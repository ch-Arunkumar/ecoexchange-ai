// Certification Model Schema
module.exports = {
  tableName: 'certifications',
  attributes: [
    'id', 'company_id', 'title', 'issuing_body', 'issue_date',
    'expiry_date', 'document_url', 'created_at'
  ]
};
