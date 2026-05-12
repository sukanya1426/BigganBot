import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../Common/ErrorAlert";

const ForgotPassword = () => {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!email) {
      setError("Email is required.");
      return;
    }

    setLoading(true);
    try {
      await forgotPassword(email);
      setMessage("Reset link sent to email.");
    } catch (err) {
      setError("Unable to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-xl backdrop-blur">
        <h2 className="text-3xl font-bold">Reset your access</h2>
        <p className="mt-2 text-sm text-haze">
          Enter your email to receive a reset link.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm text-haze">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
            />
          </div>

          {error && <ErrorAlert message={error} />}
          {message && <div className="text-sm text-emerald-200">{message}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ember px-4 py-2 font-semibold text-midnight transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <div className="mt-4 text-sm text-haze">
          <Link to="/login" className="hover:text-pearl">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
