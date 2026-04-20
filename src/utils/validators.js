/**
 * Simple form validators — return error string or null for valid.
 */

export function validateEmail(email) {
  if (!email?.trim()) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Please enter a valid email address';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export function validateDisplayName(name) {
  if (!name?.trim()) return 'Name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return null;
}

export function validateTripTitle(title) {
  if (!title?.trim()) return 'Trip name is required';
  if (title.trim().length > 80) return 'Trip name must be under 80 characters';
  return null;
}

export function validateDates(startDate, endDate) {
  if (!startDate) return 'Start date is required';
  if (!endDate) return 'End date is required';
  if (new Date(endDate) < new Date(startDate)) return 'End date must be after start date';
  return null;
}

export function validateAmount(amount) {
  const n = parseFloat(amount);
  if (!amount && amount !== 0) return 'Amount is required';
  if (isNaN(n) || n <= 0) return 'Please enter a valid positive amount';
  if (n > 10_000_000) return 'Amount seems too large';
  return null;
}

export function validateFileSize(file, maxBytes = 5 * 1024 * 1024) {
  if (!file) return 'Please select a file';
  if (file.size > maxBytes) return `File must be under ${maxBytes / (1024 * 1024)} MB`;
  return null;
}

export function validateFileType(file, accepted = ['application/pdf','image/jpeg','image/png']) {
  if (!file) return 'Please select a file';
  if (!accepted.includes(file.type)) return 'File type not supported. Use PDF, JPG, or PNG';
  return null;
}
