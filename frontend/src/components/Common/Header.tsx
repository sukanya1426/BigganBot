import { useAuth } from "../../context/AuthContext";

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-haze">Science Chatbot</p>
        <h1 className="text-2xl font-bold">Quantum Desk</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm text-haze">Signed in as</p>
          <p className="font-semibold">{user?.username || user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="rounded-full border border-ember px-4 py-2 text-sm font-semibold text-ember transition hover:bg-ember hover:text-midnight"
        >
          Log out
        </button>
      </div>
    </header>
  );
};

export default Header;
