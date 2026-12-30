import React, { useState, useEffect } from "react";
import { useCollegeBranding } from '@/shared/hooks/useCollegeBranding';
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth, type UserRole } from '../../modules/auth/context/AuthContext';
import { useThemeMode } from "../contexts/ThemeProvider";
import { useTranslation } from "../contexts/LanguageProvider";
import LanguageSwitcher from "./LanguageSwitcher";
import VriddhiLogo from "./VriddhiLogo";
import type { TranslationKey } from "../i18n";
import FloatingAIChatWidget from "./FloatingAIChatWidget";
import PortalPageEnter from "./PortalPageEnter";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Divider,
  Badge,
  Tooltip,
  Menu,
  MenuItem,
  Chip,
  Collapse,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Dashboard,
  People,
  School,
  Assessment,
  Settings,
  ExitToApp,
  Assignment,
  CalendarToday,
  TrendingUp,
  QuestionAnswer,
  Description,
  AdminPanelSettings,
  SupervisedUserCircle,
  Business,
  UploadFile,
  PersonAdd,
  ManageAccounts,
  AttachMoney,
  BarChart as BarChartIcon,
  CreditCard as CreditCardIcon,
  MonitorHeart as MonitorHeartIcon,
  LightMode,
  DarkMode,
  AccountBalance,
  CheckCircle,
  Badge as BadgeIcon,
  AutoAwesome,
  Campaign,
  FolderZip,
  NotificationsNone,
  SwapHoriz,
  ExpandMore,
  ExpandLess,
  RateReview,
  InstallMobile,
  Apps,
  Close as CloseIcon,
  LocalLibrary,
  Inventory2,
  ShoppingCart,
  Storefront,
  ReceiptLong,
  AssignmentTurnedIn,
  AccountBalanceWallet,
  Layers as LayersIcon,
} from "@mui/icons-material";
// No static Firestore import here. Layout is imported eagerly by every
// module's route table (src/modules/*/routes.tsx), which means anything it
// imports statically is preloaded before the login screen paints — and this
// component's only Firestore use is one college-name lookup that happens after
// sign-in. The import lives inside that effect instead, so the data SDK
// (Firestore, Storage, RTDB, Functions — ~213 kB gzip) stays out of the
// critical path. Same pattern in shared/components/ChangePasswordForm.tsx.
import { isPwaStandalone, requestPwaInstall } from '../pwa/install';
import { canAccessAdminPath, type AccessSettings } from '@/modules/auth/permissions';
import { useAccessSettings } from '@/modules/admin/hooks/useAccessSettings';
import { DRAWER_EXPANDED_WIDTH, DRAWER_COLLAPSED_WIDTH, NAV_LABEL_KEYS, navItems, collapsibleNavByRole, mobileTabsByRole, type MobileTab, type MobileNavItem, type MobileNavSection, filterNavForRole, isNavPathActive } from './layout/navConfig';
import type { Dispatch, SetStateAction } from 'react';
import type { AppUser } from '../../modules/auth/context/AuthContext';

export interface LayoutPhoneChromeProps {
  mobileTabs: MobileTab[];
  isMobileTabActive: (tab: MobileTab) => boolean;
  followNavPath: (path: string) => void;
  navLabel: (label: string) => string;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  moreOpen: boolean;
  setMoreOpen: Dispatch<SetStateAction<boolean>>;
  mobileNavSections: MobileNavSection[];
  currentRoleInfo: { label: string; bg: string };
  handleLogout: () => Promise<void>;
  resolvedMode: 'light' | 'dark';
  showInstallApp: boolean;
  toggleMode: () => void;
  user: AppUser | null;
  collegeName: string;
}

export function LayoutPhoneChrome({
  mobileTabs, isMobileTabActive, followNavPath, navLabel, t, moreOpen,
  setMoreOpen, mobileNavSections, currentRoleInfo, handleLogout,
  resolvedMode, showInstallApp, toggleMode, user, collegeName,
}: LayoutPhoneChromeProps) {
  return (
    <>
      {/* ─── Phone Bottom Tab Bar (student-portal parity) ─── */}
      <nav
        aria-label="Primary"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0f1729]/95 backdrop-blur-md safe-area-bottom min-[900px]:hidden"
      >
        <ul className="flex items-stretch justify-around px-1 pt-1">
          {mobileTabs.map((tab) => {
            const isActive = isMobileTabActive(tab);
            const label = navLabel(tab.label);
            return (
              <li key={tab.path} className="flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => followNavPath(tab.path)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={label}
                  className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-t-xl px-1 py-1.5 transition-colors ${
                    isActive
                      ? "text-teal-700 dark:text-teal-300"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <span
                    className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${
                      isActive ? "bg-teal-600 dark:bg-teal-400" : "bg-transparent"
                    }`}
                  />
                  <span className="relative">{tab.icon}</span>
                  <span
                    className={`w-full truncate px-0.5 text-center text-[10px] leading-none ${
                      isActive ? "font-bold" : "font-medium"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen}
              aria-label="More"
              className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-t-xl px-1 py-1.5 transition-colors ${
                moreOpen
                  ? "text-teal-700 dark:text-teal-300"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span
                className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${
                  moreOpen ? "bg-teal-600 dark:bg-teal-400" : "bg-transparent"
                }`}
              />
              <Apps fontSize="small" />
              <span className="text-[10px] font-medium leading-none">More</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* ─── Phone "More" Sheet — the rest of the nav + controls + sign out ─── */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-[60] min-[900px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-slate-200 bg-white pb-[calc(16px+env(safe-area-inset-bottom))] shadow-2xl dark:border-slate-800 dark:bg-[#131b2e] animate-[sheetUp_.22s_cubic-bezier(.22,1,.36,1)]">
            {/* Sheet header: who is signed in */}
            <div className="sticky top-0 z-10 bg-white/95 px-4 pb-3 pt-2.5 backdrop-blur dark:bg-[#131b2e]/95">
              <div className="mx-auto h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {user?.name || user?.displayName || "User"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {[currentRoleInfo.label, collegeName].filter(Boolean).join(" • ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close"
                  className="-mr-1 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>
            </div>

            {/* Tile grid: every destination not already on the bottom bar */}
            <div className="space-y-5 px-4 pb-2">
              {mobileNavSections.map((section) => (
                <section key={section.label}>
                  <h2 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {section.label}
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    {section.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMoreOpen(false)}
                        className="relative flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-2 py-3 text-center transition-colors active:bg-teal-50 active:border-teal-300 dark:border-slate-800 dark:bg-slate-900/60 dark:active:bg-teal-950/40"
                      >
                        <span className="text-teal-700 dark:text-teal-300">{item.icon}</span>
                        <span className="text-[11px] font-semibold leading-tight text-slate-700 dark:text-slate-200">
                          {navLabel(item.label)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Controls: language, theme, install, sign out */}
            <div className="mt-2 space-y-2 px-4">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <LanguageSwitcher compact showLabel={false} className="w-full" />
                </div>
                <button
                  type="button"
                  onClick={toggleMode}
                  aria-label={resolvedMode === "dark" ? "Light mode" : "Dark mode"}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors active:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {resolvedMode === "dark" ? (
                    <LightMode fontSize="small" />
                  ) : (
                    <DarkMode fontSize="small" />
                  )}
                </button>
              </div>
              {showInstallApp && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    requestPwaInstall();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 transition-colors active:bg-teal-100 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-200"
                >
                  <InstallMobile fontSize="small" /> Install Vriddhi on this phone
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition-colors active:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <ExitToApp fontSize="small" /> {t("common.signOut")}
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
