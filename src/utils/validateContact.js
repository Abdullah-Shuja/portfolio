const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Returns an object with a message for every field that is not valid.
export function validateContact({ name, email, message }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your name.";
  if (!email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(email.trim())) errors.email = "Please enter a valid email address.";
  if (message.trim().length < 10) errors.message = "Your message should be at least 10 characters.";
  return errors;
}