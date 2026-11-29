import "../styles/ErrorBanner.css";

type ErrorMessageProps = {
  message?: string | null;
};

export default function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null;

  return (
    <p role="alert" className="error-banner">
      {message}
    </p>
  );
}
