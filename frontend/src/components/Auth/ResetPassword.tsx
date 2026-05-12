import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../Common/ErrorAlert";

const ResetPassword = () => {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token missing.");
      return;
    }
    if (!password || password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setPassword("");
      setConfirmPassword("");
      navigate("/login");
    } catch (err) {
      setError("Reset failed. The token may be expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-xl backdrop-blur">
        <h2 className="text-3xl font-bold">Set a new password</h2>
        <p className="mt-2 text-sm text-haze">Choose a strong password to continue.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm text-haze">New password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm text-haze">Confirm password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
            />
          </div>

          {error && <ErrorAlert message={error} />}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ember px-4 py-2 font-semibold text-midnight transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Reset password"}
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

export default ResetPassword;
