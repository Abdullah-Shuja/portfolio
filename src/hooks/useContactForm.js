import { useState } from "react";
import { validateContact } from "../utils/validateContact";
import { sendMessage } from "../utils/sendMessage";

const FIELDS = ["name", "email", "message"];
// `botcheck` is a hidden field only bots fill in (a simple spam trap)
const EMPTY = { name: "", email: "", message: "", botcheck: "" };
// All the state of the contact form: values, errors, and sending.
export function useContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [mode, setMode] = useState("mailto");

  const errors = validateContact(values);
  // an error shows only after the visitor has left the field (or pressed Send)
  const error = (name) => (touched[name] ? errors[name] : "");

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const blur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    setTouched({ name: true, email: true, message: true });
    const firstInvalid = FIELDS.find((f) => errors[f]);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    if (values.botcheck) {
      // a bot filled the hidden field: pretend it worked, send nothing
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const result = await sendMessage(values);
      setMode(result.mode);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setTouched({});
    setStatus("idle");
  };

  return { values, error, change, blur, submit, status, mode, reset };
}