import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ErrorAlert from "../Common/ErrorAlert";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      setPassword("");
      navigate("/chat");
    } catch (err) {
      setError("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-xl backdrop-blur">
        <h2 className="text-3xl font-bold">Welcome back</h2>
        <p className="mt-2 text-sm text-haze">Ask science questions. Get crisp answers.</p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm text-haze">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-sm text-haze">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-midnight/60 px-3 py-2 text-pearl focus:border-ember focus:outline-none"
              placeholder="Your password"
            />
          </div>

          {error && <ErrorAlert message={error} />}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-ember px-4 py-2 font-semibold text-midnight transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm text-haze">
          <Link to="/forgot-password" className="hover:text-pearl">
            Forgot password?
          </Link>
          <Link to="/register" className="hover:text-pearl">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
