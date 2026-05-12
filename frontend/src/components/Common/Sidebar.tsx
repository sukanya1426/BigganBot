import React from "react";

const Sidebar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <aside className="h-full w-full border-r border-white/10 bg-white/5 backdrop-blur-sm">
      {children}
    </aside>
  );
};

export default Sidebar;
