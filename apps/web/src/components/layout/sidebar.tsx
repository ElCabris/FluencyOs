'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, MessageSquareText, Timer, BarChart3,
  Target, NotebookPen, Network, Settings, Languages, ChevronLeft,
  Flame, Zap, LogOut, User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/stores/auth.store';
import { useLanguageStore } from '@/lib/stores/language.store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/vocabulary', icon: BookOpen, label: 'Vocabulary' },
  { href: '/dashboard/phrases', icon: MessageSquareText, label: 'Phrases' },
  { href: '/dashboard/study-sessions', icon: Timer, label: 'Study Sessions' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/dashboard/goals', icon: Target, label: 'Goals' },
  { href: '/dashboard/journal', icon: NotebookPen, label: 'Journal' },
  { href: '/dashboard/knowledge-graph', icon: Network, label: 'Knowledge Graph' },
] as const;

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { activeLanguage } = useLanguageStore();

  const initials = user?.displayName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'FL';

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="relative flex h-screen flex-col border-r border-border bg-card overflow-hidden"
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between px-3 border-b border-border">
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-fluency-600 text-white text-xs font-bold">
                  F
                </div>
                <span className="font-bold text-sm tracking-tight">FluencyOS</span>
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <motion.div animate={{ rotate: collapsed ? 180 : 0 }}>
              <ChevronLeft className="h-4 w-4" />
            </motion.div>
          </Button>
        </div>

        {/* Active Language */}
        {activeLanguage && (
          <div className={cn(
            'flex items-center gap-2 border-b border-border px-3 py-2.5',
            collapsed && 'justify-center',
          )}>
            <span className="text-xl">{activeLanguage.flag}</span>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate">{activeLanguage.name}</p>
                <p className="text-xs text-muted-foreground">{activeLanguage.currentCefrLevel} → {activeLanguage.targetCefrLevel}</p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2 scrollbar-hide">
          <ul className="space-y-0.5 px-2">
            {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
              const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
              return (
                <li key={href}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href={href}
                        className={cn(
                          'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all',
                          isActive
                            ? 'bg-fluency-500/15 text-fluency-400 font-medium'
                            : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                          collapsed && 'justify-center px-2',
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{label}</span>}
                        {isActive && !collapsed && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="ml-auto h-1.5 w-1.5 rounded-full bg-fluency-400"
                          />
                        )}
                      </Link>
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent side="right">{label}</TooltipContent>
                    )}
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="border-t border-border px-2 py-2 space-y-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/dashboard/languages"
                className={cn(
                  'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all',
                  collapsed && 'justify-center px-2',
                )}
              >
                <Languages className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Languages</span>}
              </Link>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Languages</TooltipContent>}
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/dashboard/settings"
                className={cn(
                  'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all',
                  collapsed && 'justify-center px-2',
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Settings</span>}
              </Link>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Settings</TooltipContent>}
          </Tooltip>

          {/* User */}
          <div className={cn(
            'flex items-center gap-2.5 rounded-lg p-2',
            collapsed && 'justify-center',
          )}>
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.displayName} />
              <AvatarFallback className="text-xs bg-fluency-900 text-fluency-300">
                {initials}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{user?.displayName}</p>
                  <p className="text-xs text-muted-foreground truncate">Lv.{Math.floor((user?.stats?.totalXp ?? 0) / 500) + 1}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  onClick={logout}
                  aria-label="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
