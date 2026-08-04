"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/api-client";
import type { User } from "@/lib/types";

/**
 * Top bar shown above the page content. Below `md` it also hosts the
 * hamburger button that opens the off-canvas Sidebar drawer (state is owned
 * by AppShell, passed down as `onMenuClick`).
 */
export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: user } = useSWR<User>("/users/me", fetcher);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:justify-end md:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="메뉴 열기"
        className="text-xl text-slate-500 hover:text-slate-900 md:hidden"
      >
        ☰
      </button>

      {user && (
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            {user.name.slice(0, 1)}
          </span>
          <span>
            <span className="font-medium text-slate-800">{user.name}</span>님 환영합니다
          </span>
        </p>
      )}
    </header>
  );
}
