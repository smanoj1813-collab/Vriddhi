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

export interface LayoutTopBarProps {
  drawerWidth: number;
  pageTitle: string;
  user: AppUser | null;
  currentRoleInfo: { label: string; bg: string };
  effectiveRole: UserRole;
  handleLogout: () => Promise<void>;
  resolvedMode: 'light' | 'dark';
  showInstallApp: boolean;
  collapsed: boolean;
  toggleCollapse: () => void;
  toggleMode: () => void;
  collegeBranding: ReturnType<typeof useCollegeBranding>['data'];
  collegeName: string;
  userMenuAnchor: HTMLElement | null;
  setUserMenuAnchor: Dispatch<SetStateAction<HTMLElement | null>>;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

export function LayoutTopBar({
  drawerWidth, pageTitle, user, currentRoleInfo, effectiveRole, handleLogout,
  resolvedMode, showInstallApp, collapsed, toggleCollapse, toggleMode,
  collegeBranding, collegeName, userMenuAnchor, setUserMenuAnchor, t,
}: LayoutTopBarProps) {
  const navigate = useNavigate();
  return (
    <>
      {/* ─── Top App Bar ─── */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 1px 3px 0 rgba(0,0,0,0.04)",
          // Respect the notch in the installed PWA; the main area offsets by
          // the same amount so the 64px toolbar still meets the content.
          pt: { xs: "env(safe-area-inset-top)", md: 0 },
          transition: (theme) => theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar sx={{ minHeight: 64, px: { xs: 1.5, sm: 3 } }}>
          {/* Title — the current page on phones (student top bar parity),
              the college name on desktop. minWidth+truncate keeps long
              names from wrapping the toolbar out of alignment. */}
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                flexDirection: "column",
                minWidth: 0,
              }}
            >
              <span className="truncate text-[15px] font-bold leading-tight text-slate-900 dark:text-slate-100">
                {pageTitle}
              </span>
              <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                {t("role.portal", { role: currentRoleInfo.label })}
              </span>
            </Box>
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                flexDirection: "column",
                minWidth: 0,
              }}
            >
              <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t("role.portal", { role: currentRoleInfo.label })}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                {collegeBranding?.logoUrl && (
                  <img src={collegeBranding.logoUrl} alt="" className="h-6 w-6 rounded object-contain shrink-0" />
                )}
                <span className="truncate text-base lg:text-lg font-bold text-slate-800 dark:text-slate-100">
                  {collegeName || t("brand.academicManagement")}
                </span>
              </div>
            </Box>
          </Box>

          {/* Right Header Utilities */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
            <LanguageSwitcher compact showLabel={false} className="hidden sm:inline-flex" />
            {/* Theme toggle: phone/tablet only. On desktop (md+) the permanent
                sidebar footer already has Dark Mode, so showing it here too was
                a duplicate. */}
            <Tooltip title={resolvedMode === "dark" ? t("common.lightMode") : t("common.darkMode")}>
              <IconButton onClick={toggleMode} color="inherit" size="small" sx={{ p: 1, display: { xs: "inline-flex", md: "none" } }}>
                {resolvedMode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
              </IconButton>
            </Tooltip>

            {/* No sign-out up here: a destructive action in the persistent
                header was one thumb-tap away on every screen. On phones it
                lives at the bottom of the "More" sheet; everywhere else it is
                in the avatar menu (and the desktop sidebar footer). */}

            {/* Portal Switch Links */}
            <Link
              to="/student/dashboard"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800 transition-colors"
            >
              <School fontSize="inherit" />
              {t("nav.studentView")}
            </Link>

            {/* User Profile avatar menu */}
            <IconButton
              onClick={(e) => setUserMenuAnchor(e.currentTarget)}
              size="small"
              sx={{ ml: 0.5 }}
            >
              <Avatar
                src={user?.avatar || undefined}
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: "primary.main",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0) || user?.displayName?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={userMenuAnchor}
              open={Boolean(userMenuAnchor)}
              onClose={() => setUserMenuAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.5,
                    minWidth: 220,
                    borderRadius: 3,
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderColor: 'divider',
                  },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {user?.name || user?.displayName || "User"}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {user?.email || "Academic User"}
                </Typography>
                <div className="mt-2">
                  <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${currentRoleInfo.bg}`}>
                    {currentRoleInfo.label}
                  </span>
                </div>
              </Box>
              <Divider />
              {showInstallApp && (
                <MenuItem onClick={() => {
                  setUserMenuAnchor(null);
                  requestPwaInstall();
                }}>
                  <ListItemIcon><InstallMobile fontSize="small" /></ListItemIcon>
                  <ListItemText primary="Install app" secondary="Add Vriddhi to this device" />
                </MenuItem>
              )}
              <MenuItem onClick={() => {
                setUserMenuAnchor(null);
                if (effectiveRole === 'faculty' || effectiveRole === 'mentor') navigate('/faculty/settings');
                else if (effectiveRole === 'hod') navigate('/admin/settings');
                else navigate('/admin/settings');
              }}>
                <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
                <ListItemText primary="Settings" />
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <ListItemIcon sx={{ color: "error.main" }}><ExitToApp fontSize="small" /></ListItemIcon>
                <ListItemText primary={t("common.signOut")} />
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
}
