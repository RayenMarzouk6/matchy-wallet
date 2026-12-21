
"use client";

const navigation = [
  { label: "Dashboard", href: "#dashboard", icon: "⌂" },
];

export default function Sidebar() {
  return (
    <aside className="flex h-full w-full flex-col bg-[#243447] p-5 text-white lg:w-64">
      {/* Brand */}
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center">
            <img
                src="/images/logo.png"
                alt="Matchy+ Logo"
                className="h-24 w-24 object-contain"
            />
            </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide">Matchy+</h1>
          <p className="text-xs text-slate-400">WALLET</p>
        </div>
      </div>

      {/* Navigation */}
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        Menu
        </p>

        <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#2F76B9] to-[#4798AF] px-4 py-3 text-sm font-semibold text-white shadow-lg">
        <span className="text-xl">⌂</span>
        Dashboard
        </div>

      {/* Footer */}
      <div className="mt-auto border-t border-white/10 pt-5">
        <p className="text-xs text-slate-400">Matchy+ Wallet · v1.0</p>
      </div>
    </aside>
  );
}
