export default function Feedback({ error, success }) {
  if (error) return <div className="feedback error" role="alert">{error}</div>;
  if (success) return <div className="feedback success" role="status">{success}</div>;
  return null;
}
