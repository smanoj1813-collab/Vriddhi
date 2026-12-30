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
import type { AppUser } from '../../modules/auth/context/AuthContext';
import type { Dispatch, SetStateAction } from 'react';
import type { NavItem, SidebarEntry } from './layout/navConfig';

export interface LayoutDrawerContentProps {
  collapsed: boolean;
  toggleCollapse: () => void;
  user: AppUser | null;
  currentRoleInfo: { label: string; bg: string };
  collegeName: string;
  collapsibleNav: SidebarEntry[] | null;
  openGroups: Set<string>;
  setOpenGroups: Dispatch<SetStateAction<Set<string>>>;
  filteredNav: NavItem[];
  effectiveRole: UserRole;
  followNavPath: (path: string) => void;
  handleLogout: () => Promise<void>;
  isSidebarPathActive: (path: string) => boolean;
  navLabel: (label: string) => string;
  pathname: string;
  resolvedMode: 'light' | 'dark';
  showInstallApp: boolean;
  sidebarAccentText: string;
  sidebarDangerText: string;
  sidebarNavId: string;
  sidebarSelectedBg: string;
  sidebarSelectedHoverBg: string;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  toggleGroup: (label: string) => void;
  toggleMode: () => void;
}

export function LayoutDrawerContent({
  collapsed, toggleCollapse, user, currentRoleInfo, collegeName, collapsibleNav,
  filteredNav, effectiveRole, followNavPath, handleLogout, isSidebarPathActive,
  navLabel, pathname, resolvedMode, showInstallApp, openGroups, setOpenGroups, sidebarAccentText,
  sidebarDangerText, sidebarNavId, sidebarSelectedBg, sidebarSelectedHoverBg,
  t, toggleGroup, toggleMode,
}: LayoutDrawerContentProps) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "background.paper" }}>
      {/* Brand Header */}
      <Box
        sx={{
          height: 64,
          px: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Link
          to="/"
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}
          aria-label={collapsed ? "Vriddhi Institutions" : `Vriddhi Institutions — ${t("brand.subtitle")}`}
        >
          {collapsed ? (
            <VriddhiLogo variant="mark" height={34} reverse={resolvedMode === "dark"} className="shrink-0" />
          ) : (
            <VriddhiLogo variant="horizontal" height={34} reverse={resolvedMode === "dark"} className="shrink-0" />
          )}
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide uppercase truncate">
                {t("brand.subtitle")}
              </span>
            </div>
          )}
        </Link>

        {/* Desktop Collapse Toggle */}
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <IconButton
            size="small"
            aria-label={t(collapsed ? "nav.expandSidebar" : "nav.collapseSidebar")}
            onClick={toggleCollapse}
            sx={{
              color: "text.secondary",
              bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              '&:hover': { bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
            }}
          >
            {collapsed ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
          </IconButton>
        </Box>
      </Box>

      {/* College & Profile Mini-Banner */}
      {!collapsed && (
        <Box
          sx={{
            p: 2,
            mx: 1.5,
            my: 1.5,
            borderRadius: 2.5,
            bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(13, 148, 136, 0.04)',
            border: '1px solid',
            borderColor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(13, 148, 136, 0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            src={user?.avatar || undefined}
            sx={{
              width: 38,
              height: 38,
              bgcolor: 'primary.main',
              fontWeight: 700,
              fontSize: 15,
              boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)',
            }}
          >
            {user?.name?.charAt(0) || user?.displayName?.charAt(0) || 'U'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: "text.primary", fontSize: '0.85rem' }}>
              {user?.name || user?.displayName || 'Faculty User'}
            </Typography>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${currentRoleInfo.bg}`}>
                {currentRoleInfo.label}
              </span>
            </div>
            {collegeName && (
              <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mt: 0.5, fontSize: '11px', fontWeight: 500 }} noWrap>
                {collegeName}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* Navigation Links */}
      <List sx={{ flex: 1, overflowY: "auto", px: 1, py: 1 }}>
        {collapsibleNav ? (
          <>
            {/* Grouped roles: collapsible master groups.
                Navigation-only reorganisation — every path lives in the role's
                routes file unchanged. */}
            {collapsibleNav.map((entry, index) => {
              if (entry.kind === "link") {
                const isActive =
                  isSidebarPathActive(entry.path) ||
                  (pathname === "/faculty" && entry.path === "/faculty/dashboard");
                return (
                  <ListItem key={entry.path} disablePadding sx={{ mb: 0.5 }}>
                    <Tooltip title={collapsed ? navLabel(entry.label) : ""} placement="right" arrow>
                      <ListItemButton
                        className="portal-motion-target"
                        onClick={() => followNavPath(entry.path)}
                        selected={isActive}
                        aria-current={isActive ? "page" : undefined}
                        sx={{
                          borderRadius: 2,
                          justifyContent: collapsed ? "center" : "flex-start",
                          px: collapsed ? 1.5 : 2,
                          py: 1,
                          minHeight: 44,
                          transition: "all 0.15s ease",
                          "&.Mui-selected": {
                            bgcolor: sidebarSelectedBg,
                            color: "#ffffff",
                            boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                            "&:hover": { bgcolor: sidebarSelectedHoverBg },
                            "& .MuiListItemIcon-root": { color: "#ffffff" },
                            "& .MuiTypography-root": { fontWeight: 600 },
                          },
                          "&:hover": {
                            bgcolor: resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                          },
                        }}
                      >
                        <ListItemIcon
                          className="portal-interactive-icon"
                          sx={{
                            minWidth: collapsed ? "auto" : 36,
                            color: isActive ? "#ffffff" : "text.secondary",
                            justifyContent: "center",
                          }}
                        >
                          {entry.icon}
                        </ListItemIcon>
                        {!collapsed && (
                          <ListItemText
                            primary={
                              <Typography
                                variant="body2"
                                sx={{
                                  fontSize: "0.875rem",
                                  fontWeight: isActive ? 600 : 500,
                                  color: isActive ? "#ffffff" : "text.primary",
                                }}
                              >
                                {navLabel(entry.label)}
                              </Typography>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                );
              }

              const isGroupActive = entry.children.some((child) =>
                isSidebarPathActive(child.path)
              );
              const isOpen = openGroups.has(entry.label);
              const groupButtonId = `${sidebarNavId}-group-${index}`;
              const groupPanelId = `${groupButtonId}-panel`;

              return (
                <Box component="li" key={entry.label} sx={{ listStyle: "none" }}>
                  <ListItem component="div" disablePadding sx={{ mb: 0.5 }}>
                    <Tooltip title={collapsed ? navLabel(entry.label) : ""} placement="right" arrow>
                      <ListItemButton
                        className="portal-motion-target"
                        id={groupButtonId}
                        aria-label={navLabel(entry.label)}
                        onClick={() => {
                          if (collapsed && effectiveRole === "superadmin") {
                            // A compact-rail group reveals its choices instead
                            // of unexpectedly navigating to the first child.
                            toggleCollapse();
                            setOpenGroups(new Set([entry.label]));
                          } else if (collapsed) {
                            followNavPath(entry.children[0].path);
                          } else {
                            toggleGroup(entry.label);
                          }
                        }}
                        aria-expanded={!collapsed && isOpen}
                        aria-controls={!collapsed && isOpen ? groupPanelId : undefined}
                        sx={{
                          borderRadius: 2,
                          justifyContent: collapsed ? "center" : "flex-start",
                          px: collapsed ? 1.5 : 2,
                          py: 1,
                          minHeight: 44,
                          transition: "all 0.15s ease",
                          ...(isGroupActive
                            ? {
                                bgcolor:
                                  resolvedMode === "dark"
                                    ? "rgba(13, 148, 136, 0.14)"
                                    : "rgba(13, 148, 136, 0.07)",
                                "& .MuiListItemIcon-root": { color: sidebarAccentText },
                                "& .MuiTypography-root": { fontWeight: 700, color: sidebarAccentText },
                              }
                            : {
                                "&:hover": {
                                  bgcolor:
                                    resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                                },
                              }),
                        }}
                      >
                        <ListItemIcon
                          className="portal-interactive-icon"
                          sx={{
                            minWidth: collapsed ? "auto" : 36,
                            color: isGroupActive ? sidebarAccentText : "text.secondary",
                            justifyContent: "center",
                          }}
                        >
                          {entry.icon}
                        </ListItemIcon>
                        {!collapsed && (
                          <>
                            <ListItemText
                              primary={
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontSize: "0.875rem",
                                    fontWeight: isGroupActive ? 700 : 600,
                                    color: isGroupActive ? sidebarAccentText : "text.primary",
                                  }}
                                >
                                  {navLabel(entry.label)}
                                </Typography>
                              }
                            />
                            {isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                          </>
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>

                  {!collapsed && (
                    <Collapse id={groupPanelId} role="group" aria-labelledby={groupButtonId} in={isOpen} timeout="auto" unmountOnExit>
                      <List disablePadding sx={{ px: 0.5, mb: 0.5 }}>
                        {entry.children.map((child) => {
                          const isActive = isSidebarPathActive(child.path);
                          return (
                            <ListItem key={child.path} disablePadding sx={{ mb: 0.25 }}>
                              <ListItemButton
                        className="portal-motion-target"
                                onClick={() => followNavPath(child.path)}
                                selected={isActive}
                                aria-current={isActive ? "page" : undefined}
                                sx={{
                                  borderRadius: 2,
                                  pl: 3.5,
                                  pr: 2,
                                  py: 0.75,
                                  minHeight: 40,
                                  transition: "all 0.15s ease",
                                  "&.Mui-selected": {
                                    bgcolor: sidebarSelectedBg,
                                    color: "#ffffff",
                                    boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                                    "&:hover": { bgcolor: sidebarSelectedHoverBg },
                                    "& .MuiListItemIcon-root": { color: "#ffffff" },
                                    "& .MuiTypography-root": { fontWeight: 600 },
                                  },
                                  "&:hover": {
                                    bgcolor:
                                      resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                                  },
                                }}
                              >
                                <ListItemIcon
                          className="portal-interactive-icon"
                                  sx={{
                                    minWidth: 30,
                                    color: isActive ? "#ffffff" : "text.secondary",
                                    justifyContent: "center",
                                  }}
                                >
                                  {child.icon}
                                </ListItemIcon>
                                <ListItemText
                                  primary={
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontSize: "0.82rem",
                                        fontWeight: isActive ? 600 : 500,
                                        color: isActive ? "#ffffff" : "text.primary",
                                      }}
                                    >
                                      {navLabel(child.label)}
                                    </Typography>
                                  }
                                />
                              </ListItemButton>
                            </ListItem>
                          );
                        })}
                      </List>
                    </Collapse>
                  )}
                </Box>
              );
            })}
          </>
        ) : (
        filteredNav.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== "/admin" && item.path !== "/faculty" && item.path !== "/superadmin" && location.pathname.startsWith(item.path));

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={collapsed ? (NAV_LABEL_KEYS[item.label] ? t(NAV_LABEL_KEYS[item.label]) : item.label) : ""} placement="right" arrow>
                <ListItemButton
                        className="portal-motion-target"
                  onClick={() => navigate(item.path)}
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    justifyContent: collapsed ? "center" : "flex-start",
                    px: collapsed ? 1.5 : 2,
                    py: 1,
                    minHeight: 44,
                    transition: 'all 0.15s ease',
                    "&.Mui-selected": {
                      bgcolor: sidebarSelectedBg,
                      color: "#ffffff",
                      boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                      "&:hover": { bgcolor: sidebarSelectedHoverBg },
                      "& .MuiListItemIcon-root": { color: "#ffffff" },
                      "& .MuiTypography-root": { fontWeight: 600 },
                    },
                    "&:hover": {
                      bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                    },
                  }}
                >
                  <ListItemIcon
                          className="portal-interactive-icon"
                    sx={{
                      minWidth: collapsed ? "auto" : 36,
                      color: isActive ? "#ffffff" : "text.secondary",
                      justifyContent: "center",
                    }}
                  >
                    {item.badge ? (
                      <Badge badgeContent={item.badge} color="error">
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '0.875rem',
                            fontWeight: isActive ? 600 : 500,
                            color: isActive ? "#ffffff" : "text.primary",
                          }}
                        >
                          {NAV_LABEL_KEYS[item.label] ? t(NAV_LABEL_KEYS[item.label]) : item.label}
                        </Typography>
                      }
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })
        )}
      </List>

      <Divider sx={{ borderColor: "divider" }} />

      {/* Footer / Controls */}
      <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
        {showInstallApp && (
          <ListItemButton
                        className="portal-motion-target"
            onClick={requestPwaInstall}
            sx={{
              borderRadius: 2,
              justifyContent: collapsed ? "center" : "flex-start",
              px: collapsed ? 1.5 : 2,
              py: 0.8,
              color: sidebarAccentText,
              "&:hover": { bgcolor: resolvedMode === 'dark' ? 'rgba(20,184,166,0.1)' : '#f0fdfa' },
            }}
          >
            <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: sidebarAccentText, justifyContent: "center" }}>
              <InstallMobile fontSize="small" />
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={<Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>Install app</Typography>}
              />
            )}
          </ListItemButton>
        )}

        <ListItemButton
                        className="portal-motion-target"
          onClick={toggleMode}
          sx={{
            borderRadius: 2,
            justifyContent: collapsed ? "center" : "flex-start",
            px: collapsed ? 1.5 : 2,
            py: 0.8,
            color: "text.secondary",
            "&:hover": { bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f1f5f9' },
          }}
        >
          <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: "text.secondary", justifyContent: "center" }}>
            {resolvedMode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  {resolvedMode === "dark" ? t("common.lightMode") : t("common.darkMode")}
                </Typography>
              }
            />
          )}
        </ListItemButton>

        <ListItemButton
                        className="portal-motion-target"
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            justifyContent: collapsed ? "center" : "flex-start",
            px: collapsed ? 1.5 : 2,
            py: 0.8,
            color: sidebarDangerText,
            "&:hover": { bgcolor: "error.light", opacity: 0.15 },
          }}
        >
          <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: sidebarDangerText, justifyContent: "center" }}>
            <ExitToApp fontSize="small" />
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  {t("common.signOut")}
                </Typography>
              }
            />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );
}
