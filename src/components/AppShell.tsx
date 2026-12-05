"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Compass,
  Bookmark,
  Mail,
  Kanban,
  UserCheck,
  Database,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/drafts", label: "Email drafts", icon: Mail },
  { href: "/tracker", label: "Outreach", icon: Kanban },
  { href: "/profile", label: "My profile", icon: UserCheck },
  { href: "/database", label: "Startup database", icon: Database },
  { href: "/settings", label: "Settings", icon: Settings },
];

function getBreadcrumb(pathname: string): { section: string; title: string } {
  if (pathname === "/") return { section: "Workspace", title: "Overview" };
  if (pathname.startsWith("/discover")) return { section: "Network", title: "Discover founders" };
  if (pathname.startsWith("/saved")) return { section: "Network", title: "Saved founders" };
  if (pathname.startsWith("/founders/")) return { section: "Founder", title: "Profile" };
  if (pathname.startsWith("/drafts")) return { section: "Compose", title: "Email drafts" };
  if (pathname.startsWith("/tracker")) return { section: "Pipeline", title: "Outreach" };
  if (pathname.startsWith("/profile")) return { section: "Onboarding", title: "My profile" };
  if (pathname.startsWith("/database")) return { section: "Directory", title: "Startup database" };
  if (pathname.startsWith("/settings")) return { section: "Workspace", title: "Settings" };
  return { section: "Workspace", title: "FounderReach" };
}

interface HeaderInfo {
  fullName: string;
  headline: string | null;
  completion: number;
  draftsCount: number;
  upcomingFollowUps: Array<{
    id: string;
    founderName: string;
    companyName: string;
    status: string;
    followUpDate: string;
  }>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [headerInfo, setHeaderInfo] = useState<HeaderInfo>({
    fullName: "Samar Anand",
    headline: null,
    completion: 100,
    draftsCount: 0,
    upcomingFollowUps: [],
  });

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.profile) {
          setHeaderInfo({
            fullName: data.profile.fullName,
            headline: data.profile.headline,
            completion: data.profile.completion,
            draftsCount: data.metrics?.draftsCount ?? 0,
            upcomingFollowUps: data.upcomingFollowUps ?? [],
          });
        }
      })
      .catch(() => {});
  }, [pathname]);

  // Keyboard shortcut Cmd/Ctrl + K focuses global search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/discover?search=${encodeURIComponent(q)}` : "/discover");
    setMobileOpen(false);
  }

  const initials = headerInfo.fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const crumb = getBreadcrumb(pathname);

  return (
    <div className="flex min-h-screen bg-[#FAF9F7] text-zinc-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-stone-200/90 bg-white transition-all duration-200 lg:flex lg:flex-col ${
          collapsed ? "w-[68px]" : "w-60"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-white shadow-xs">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 13V4.5C3 3.67 3.67 3 4.5 3H13M3 8.5H10.5M10.5 8.5L7.75 5.75M10.5 8.5L7.75 11.25"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            {!collapsed && (
              <span className="truncate text-[15px] font-semibold tracking-tight text-zinc-900">
                FounderReach
              </span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-stone-100 hover:text-zinc-700"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 px-2.5 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all ${
                  active
                    ? "bg-stone-100 text-zinc-900 shadow-[inset_0_0_0_1px_rgba(231,229,228,0.8)]"
                    : "text-zinc-600 hover:bg-stone-100/60 hover:text-zinc-900"
                }`}
              >
                <span className="flex items-center gap-2.5 overflow-hidden">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      active ? "text-indigo-700" : "text-zinc-400 group-hover:text-zinc-700"
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.href === "/drafts" && headerInfo.draftsCount > 0 && (
                  <span className="rounded-full bg-stone-200/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-700">
                    {headerInfo.draftsCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-3">
            <Link
              href="/profile"
              className="block rounded-xl border border-stone-200/80 bg-[#FAF9F7] p-3 transition-colors hover:border-indigo-200 hover:bg-white"
            >
              <div className="flex items-center justify-between text-xs font-medium text-zinc-700">
                <span>Profile strength</span>
                <span className="font-mono text-[11px] font-semibold text-indigo-700">
                  {headerInfo.completion}%
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                  style={{ width: `${headerInfo.completion}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Guided onboarding</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-900/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-stone-200 px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-700 text-white">
                  <span className="text-xs font-bold">FR</span>
                </div>
                <span className="text-sm font-semibold text-zinc-900">FounderReach</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-stone-100"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-stone-100 text-zinc-900"
                        : "text-zinc-600 hover:bg-stone-100/70"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-indigo-700" : "text-zinc-400"}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-stone-200/80 bg-[#FAF9F7]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-zinc-600 hover:bg-stone-200/60 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-1.5 text-xs text-zinc-500 sm:flex">
              <span>{crumb.section}</span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
              <span className="font-medium text-zinc-900">{crumb.title}</span>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search founders, startups..."
                className="w-full rounded-lg border border-stone-200/90 bg-white py-1.5 pl-8 pr-12 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
                ⌘K
              </kbd>
            </form>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileMenuOpen(false);
                }}
                className="relative rounded-lg border border-stone-200/90 bg-white p-1.5 text-zinc-600 transition-colors hover:bg-stone-50 hover:text-zinc-900"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {headerInfo.upcomingFollowUps.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-stone-200 bg-white p-3 shadow-lg">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Follow-up reminders
                    </span>
                    <Link
                      href="/tracker"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-indigo-700 hover:underline"
                    >
                      Open pipeline
                    </Link>
                  </div>
                  {headerInfo.upcomingFollowUps.length === 0 ? (
                    <p className="py-4 text-center text-xs text-zinc-500">
                      No pending follow-ups scheduled.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {headerInfo.upcomingFollowUps.map((f) => (
                        <Link
                          key={f.id}
                          href="/tracker"
                          onClick={() => setNotifOpen(false)}
                          className="block rounded-lg border border-stone-100 bg-[#FAF9F7] p-2.5 transition-colors hover:border-indigo-200"
                        >
                          <div className="text-xs font-medium text-zinc-900">
                            {f.founderName} · {f.companyName}
                          </div>
                          <div className="mt-0.5 text-[11px] text-zinc-500">
                            {f.status} · Follow up {new Date(f.followUpDate).toLocaleDateString()}
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Avatar & Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileMenuOpen(!profileMenuOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-stone-200/90 bg-white py-1 pl-1 pr-2.5 text-xs transition-colors hover:bg-stone-50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-700 text-[11px] font-semibold text-white">
                  {initials || "SA"}
                </span>
                <span className="hidden font-medium text-zinc-800 sm:inline">
                  {headerInfo.fullName}
                </span>
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg">
                  <div className="border-b border-stone-100 px-3 py-2">
                    <div className="text-xs font-semibold text-zinc-900">
                      {headerInfo.fullName}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      Profile {headerInfo.completion}% complete
                    </div>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 block rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    Edit profile & resume
                  </Link>
                  <Link
                    href="/saved"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    Saved founders
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    Settings & verification policy
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-8 sm:py-8 lg:pb-12">{children}</main>
      </div>

      {/* Compact Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-stone-200 bg-white/95 py-2 backdrop-blur-md lg:hidden">
        {[
          { href: "/", label: "Overview", icon: Home },
          { href: "/discover", label: "Discover", icon: Compass },
          { href: "/drafts", label: "Drafts", icon: Mail },
          { href: "/tracker", label: "Outreach", icon: Kanban },
          { href: "/profile", label: "Profile", icon: UserCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 text-[10px] font-medium ${
                active ? "text-indigo-700" : "text-zinc-500"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
