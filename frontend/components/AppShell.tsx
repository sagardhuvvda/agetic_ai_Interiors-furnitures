"use client";

import React, { useEffect, useState } from "react";
import { isMockMode } from "@/services/api";
import { SAMPLE_CONVERSATIONS, SAMPLE_RIGHT_PANEL_CONTEXT } from "@/mocks/data";
import { ChatConversation, RightPanelContext } from "@/types";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { RightPanel } from "./RightPanel";
import { Drawer } from "./Overlay";

/** Main application shell combining Header, collapsible Sidebar, optional RightPanel, and Footer. */
export function AppShell({
  pageTitle,
  isAdmin = false,
  slimFooter = false,
  showRightPanel = false,
  conversations = SAMPLE_CONVERSATIONS,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  rightPanelContext = SAMPLE_RIGHT_PANEL_CONTEXT,
  children,
}: {
  pageTitle: string;
  isAdmin?: boolean;
  slimFooter?: boolean;
  showRightPanel?: boolean;
  conversations?: ChatConversation[];
  activeConversationId?: string;
  onNewChat?: () => void;
  onSelectConversation?: (id: string) => void;
  onRenameConversation?: (id: string, title: string) => void;
  onDeleteConversation?: (id: string) => void;
  rightPanelContext?: RightPanelContext;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(showRightPanel);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("if_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("if_sidebar_collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop sidebar */}
      <div className="hidden h-full lg:block">
        {isAdmin ? (
          <AdminSidebar
            collapsed={collapsed}
            onToggleCollapse={toggleCollapse}
          />
        ) : (
          <Sidebar
            collapsed={collapsed}
            onToggleCollapse={toggleCollapse}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onNewChat={onNewChat}
            onSelectConversation={onSelectConversation}
            onRenameConversation={onRenameConversation}
            onDeleteConversation={onDeleteConversation}
          />
        )}
      </div>

      {/* Mobile drawer sidebar */}
      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title={isAdmin ? "Admin Navigation" : "Navigation"}
        side="left"
      >
        <div className="-m-4 h-full">
          {isAdmin ? (
            <AdminSidebar
              collapsed={false}
              onToggleCollapse={() => {}}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          ) : (
            <Sidebar
              collapsed={false}
              onToggleCollapse={() => {}}
              conversations={conversations}
              activeConversationId={activeConversationId}
              onNewChat={onNewChat}
              onSelectConversation={onSelectConversation}
              onRenameConversation={onRenameConversation}
              onDeleteConversation={onDeleteConversation}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          )}
        </div>
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        {isMockMode() && (
          <div className="border-b border-[var(--amber)]/30 bg-[var(--amber)]/12 px-4 py-1 text-center text-[11px] font-medium text-[var(--text)]">
            UI preview: mock data — backend API is not connected yet.
          </div>
        )}

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
            <Header
              pageTitle={pageTitle}
              isAdmin={isAdmin}
              onToggleSidebar={() => setMobileNavOpen((o) => !o)}
              showRightPanelButton={showRightPanel}
              onToggleRightPanel={() => setRightOpen((o) => !o)}
            />
            <div className="flex-1">{children}</div>
            <Footer slim={slimFooter} />
          </main>

          {showRightPanel && (
            <RightPanel
              open={rightOpen}
              onClose={() => setRightOpen(false)}
              context={rightPanelContext}
            />
          )}
        </div>
      </div>
    </div>
  );
}
