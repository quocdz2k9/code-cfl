import { Sun, Moon, Gamepad2 } from 'lucide-react';

interface NavbarProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function Navbar({ theme, toggleTheme }: NavbarProps) {
  return (
    <nav className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black sticky top-0 z-50 transition-colors">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg tracking-wide">
          <Gamepad2 className="w-6 h-6 text-neutral-900 dark:text-neutral-100" />
          <span className="text-neutral-900 dark:text-neutral-100">VNG Giftcode</span>
        </div>
        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-neutral-100" />
          ) : (
            <Moon className="w-5 h-5 text-neutral-900" />
          )}
        </button>
      </div>
    </nav>
  );
}

