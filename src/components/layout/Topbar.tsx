import { Menu } from "lucide-react";

interface TopbarProps {
  onMenuClick: () => void;
}

function Topbar({ onMenuClick }: TopbarProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Navigatiemenu openen"
          className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 md:hidden"
        >
          <Menu size={22} />
        </button>

        <p className="text-sm text-gray-500">Booking System</p>
      </div>

      <button className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-600 transition hover:bg-gray-50 sm:px-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
          MM
        </div>

        <span className="hidden sm:inline">Business Owner</span>

        <span className="text-gray-400">⌄</span>
      </button>
    </header>
  );
}

export default Topbar;
