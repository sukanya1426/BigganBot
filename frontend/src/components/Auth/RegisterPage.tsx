import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../Common/ErrorAlert";

const passwordScore = (password: string) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
};

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const score = passwordScore(password);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email || !username || !password) {
      setError("Email, username, and password are required.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!accepted) {
      setError("You must accept the terms.");
      return;
    }

    setLoading(true);
    try {
      await register(email, username, password, fullName);
      setPassword("");
      setConfirmPassword("");
      navigate("/chat");
    } catch (err) {
      setError("Registration failed. Try a different email or username.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-8 shadow-xl backdrop-blur">
        <h2 className="text-3xl font-bold">Create your lab pass</h2>
        <p className="mt-2 text-sm text-haze">Start a focused science chat session.</p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm text-haze">Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm text-haze">Username</label>
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-haze">Full name</label>
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
            />
          </div>

          <div>
            <label className="text-sm text-haze">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
            />
            <div className="mt-2 h-1 w-full rounded bg-white/10">
              <div
                className={`h-1 rounded transition-all ${
                  score <= 1
                    ? "w-1/4 bg-red-400"
                    : score === 2
                    ? "w-2/4 bg-amber-300"
                    : score === 3
                    ? "w-3/4 bg-amber-200"
                    : "w-full bg-emerald-300"
                }`}
              />
            </div>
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

          <label className="flex items-center gap-2 text-sm text-haze">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-midnight/60"
            />
            I agree to the terms and privacy policy.
          </label>

          {error && <ErrorAlert message={error} />}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ember px-4 py-2 font-semibold text-midnight transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="mt-4 text-sm text-haze">
          Already have an account?{" "}
          <Link to="/login" className="hover:text-pearl">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
