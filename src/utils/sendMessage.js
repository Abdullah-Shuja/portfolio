import { contact } from "../data/contact";

// Optional: a form service link (for example from Formspree), set in the .env file.
const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT;
if (!ENDPOINT && import.meta.env.DEV) {
  console.warn(
    "[contact] VITE_CONTACT_ENDPOINT is empty, so the form falls back to the mail app. Check that the file is named .env and restart npm run dev."
  );
}

// Sends the message. Returns which way was used: "endpoint" or "mailto".
export async function sendMessage({ name, email, message }) {
  if (ENDPOINT) {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    if (!response.ok) throw new Error("The message could not be sent.");
    return { mode: "endpoint" };
  }

  // no service set up: open the visitor's email app with the message ready
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name} (${email})`);
  window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
  return { mode: "mailto" };
}