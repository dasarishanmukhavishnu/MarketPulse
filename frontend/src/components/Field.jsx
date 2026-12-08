export default function Field({ label, error, ...props }) {
  const id = props.id || props.name;
  return <label className="field" htmlFor={id}>{label}<input id={id} {...props} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />{error && <span className="field-error" id={`${id}-error`}>{error}</span>}</label>;
}
