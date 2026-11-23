// One field. The label sits inside it and floats up when you type or focus.
export default function FormField({ label, name, error, textarea = false, ...props }) {
  const id = `contact-${name}`;
  const errorId = `${id}-error`;
  const Tag = textarea ? "textarea" : "input";

  return (
    <div data-reveal>
      <div className="relative">
        <Tag
          id={id}
          name={name}
          rows={textarea ? 5 : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
          placeholder=" "
          className={`peer block w-full resize-none border-b bg-transparent pb-3 pt-7 text-lg text-cream outline-none transition-colors ${
            error ? "border-red-300/70" : "border-cream/30"
          }`}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-0 top-6 origin-left text-lg text-cream/40 transition-all duration-300 peer-focus:top-1 peer-focus:scale-75 peer-focus:text-gold peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:scale-75"
        >
          {label}
        </label>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out peer-focus:scale-x-100"
        />
      </div>
      <p id={errorId} className="mt-2 min-h-[1.25rem] text-sm text-red-300">
        {error}
      </p>
    </div>
  );
}