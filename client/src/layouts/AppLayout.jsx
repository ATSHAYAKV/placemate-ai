import { Menu } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import Logo from '../components/Logo.jsx';
import Sidebar from '../components/Sidebar.jsx';

export default function AppLayout() {
  const { key } = useLocation(); // changes on every navigation, even to the same page
  const menuRef = useRef(null);

  // After choosing a page: close the mobile menu and start at the top.
  useEffect(() => {
    menuRef.current?.close();
    window.scrollTo(0, 0);
  }, [key]);

  // If the window grows to desktop size, the mobile menu is no longer needed.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeMenu = () => menuRef.current?.close();
    desktop.addEventListener('change', closeMenu);
    return () => desktop.removeEventListener('change', closeMenu);
  }, []);

  return (
    <div className="lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block"><Sidebar /></aside>

      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-4 py-2.5 lg:hidden">
        <Logo />
        <button type="button" aria-label="Open menu" onClick={() => menuRef.current.showModal()}
          className="grid size-11 place-items-center rounded-xl hover:bg-canvas">
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </header>

      {/* <dialog> handles the Escape key and keyboard focus for us. */}
      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(event) => { if (event.target === menuRef.current) menuRef.current.close(); }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] backdrop:bg-ink/40"
      >
        <Sidebar />
      </dialog>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
