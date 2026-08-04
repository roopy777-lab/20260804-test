"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "대시보드" },
  {
    label: "수강과목 관리",
    children: [
      { href: "/lectures", label: "목록" },
      { href: "/lectures/new", label: "생성" },
    ],
  },
  {
    label: "성적관리",
    children: [
      { href: "/scores/upload", label: "성적입력" },
      { href: "/scores", label: "수강과목별 성적조회" },
    ],
  },
  {
    label: "기준정보 관리",
    children: [
      { href: "/departments", label: "학과 관리" },
      { href: "/grade-scales", label: "학점환산 기준 관리" },
    ],
  },
];

/**
 * App navigation sidebar.
 *
 * On mobile (below `md`) this renders as an off-canvas drawer that slides in
 * from the left and is controlled by `open`/`onClose` (state lives in
 * AppShell so Topbar's hamburger button can toggle it). On `md` and above it
 * is always visible as a static column, and `open`/`onClose` have no effect.
 */
export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  // Any navigation click should also close the mobile drawer; on desktop
  // onClose is a no-op since the drawer classes don't apply there anyway.
  function handleNavigate() {
    onClose();
  }

  return (
    <>
      {/* Backdrop: only present (and clickable) while the drawer is open on mobile. */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out md:static md:z-0 md:w-60 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-600 text-xs font-bold text-white">
              성
            </span>
            <p className="text-sm font-semibold text-slate-900">성적 조회 프로그램</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="메뉴 닫기"
            className="text-slate-400 hover:text-slate-600 md:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            if (!item.children) {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href!}
                  onClick={handleNavigate}
                  className={`block rounded-md px-3 py-2 text-sm font-medium ${
                    active ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <div key={item.label} className="pt-2">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {item.label}
                </p>
                {item.children.map((child) => {
                  const active = pathname === child.href;
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={handleNavigate}
                      className={`block rounded-md px-3 py-2 text-sm font-medium ${
                        active ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                      }`}
                    >
                      {child.label}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <button
            onClick={handleLogout}
            className="w-full rounded-md px-3 py-2 text-left text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700"
          >
            로그아웃
          </button>
        </div>
      </aside>
    </>
  );
}
