import FormField from "./FormField";
import SendButton from "./SendButton";
import SentMessage from "./SentMessage";
import { useContactForm } from "../../hooks/useContactForm";
import { contact } from "../../data/contact";

// The form, and the message that replaces it after sending.
export default function ContactForm() {
  const { values, error, change, blur, submit, status, mode, reset } = useContactForm();

  if (status === "sent") return <SentMessage mode={mode} onReset={reset} />;

  return (
    <form onSubmit={submit} noValidate className="relative space-y-2">
      <FormField
        label="Name"
        name="name"
        autoComplete="name"
        value={values.name}
        error={error("name")}
        onChange={change}
        onBlur={blur}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={values.email}
        error={error("email")}
        onChange={change}
        onBlur={blur}
      />
      <FormField
        label="Message"
        name="message"
        textarea
        value={values.message}
        error={error("message")}
        onChange={change}
        onBlur={blur}
      />

      {/* spam trap: hidden from people, filled in by bots */}
      <input
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={values.botcheck}
        onChange={change}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      {status === "error" && (
        <p role="alert" className="text-sm text-red-300">
          Something went wrong. Please try again, or write to me at {contact.email}.
        </p>
      )}

      <div data-reveal className="pt-4">
        <SendButton sending={status === "sending"} />
      </div>
    </form>
  );
} 