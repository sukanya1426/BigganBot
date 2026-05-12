const SearchBar: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  return (
    <div>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search conversations"
        className="w-full rounded-xl border border-white/10 bg-midnight/60 px-3 py-2 text-sm text-pearl focus:border-ember focus:outline-none"
      />
    </div>
  );
};

export default SearchBar;
