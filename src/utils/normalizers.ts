/**
 * Normalize phone number to E.164 format
 */
export const normalizePhone = (phone: string): string => {
  if (!phone) return '';
  
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // If it starts with country code, return as is
  if (digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }
  
  // If it's a US number without country code, add +1
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  
  // Return original if we can't normalize
  return phone;
};

/**
 * Normalize email address
 */
export const normalizeEmail = (email: string): string => {
  if (!email) return '';
  
  return email.toLowerCase().trim();
};

/**
 * Normalize string input (trim and remove extra spaces)
 */
export const normalizeString = (str: string): string => {
  if (!str) return '';
  
  return str.trim().replace(/\s+/g, ' ');
};

/**
 * Validate E.164 phone number format
 */
export const isValidE164Phone = (phone: string): boolean => {
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Sanitize string to prevent XSS
 */
export const sanitizeString = (str: string): string => {
  if (!str) return '';
  
  return str
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
};
