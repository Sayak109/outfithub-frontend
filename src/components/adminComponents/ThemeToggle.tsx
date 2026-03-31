'use client';
import { usePathname } from 'next/navigation';
import { useThemeContext } from './ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useThemeContext();
  const pathname = usePathname();

  return (
    <>
      {/* <button onClick={toggleTheme} className='drakmode_btn'>
        <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
        <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
      </button> */}
      {(pathname.startsWith("/admin") || pathname === "/profile") && <div className="mode_toggle">
        <button
          className={`light_mode ${theme === 'light' ? 'active' : ''}`}
          onClick={() => theme !== 'light' && toggleTheme()}
        >
          <i className="fa-solid fa-sun"></i>
          <span>Light Mode</span>
        </button>
        <button
          className={`dark_mode ${theme === 'dark' ? 'active' : ''}`}
          onClick={() => theme !== 'dark' && toggleTheme()}
        >
          <i className="fa-regular fa-moon"></i>
          <span>Dark Mode</span>
        </button>
      </div>}
    </>
  );
}
