"use client";

import React, { useState } from "react";
import { useTheme } from "next-themes";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  FormField,
  Input,
  Select,
  Switch,
} from "@/components/FormControls";
import { Toast } from "@/components/Overlay";
import { SAMPLE_USER } from "@/mocks/data";
import { updateCustomerPreferences } from "@/services/customers";

/** Customer settings page covering profile, appearance, language placeholder, consent, and Telegram placeholder. */
export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(SAMPLE_USER.name);
  const [phone, setPhone] = useState(SAMPLE_USER.phone);
  const [location, setLocation] = useState(SAMPLE_USER.location);
  const [emailNotifications, setEmailNotifications] = useState(
    SAMPLE_USER.emailNotifications
  );
  const [marketingConsent, setMarketingConsent] = useState(
    SAMPLE_USER.marketingConsent
  );
  const [language, setLanguage] = useState("en");
  const [toast, setToast] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCustomerPreferences({
      name,
      phone,
      location,
      emailNotifications,
      marketingConsent,
    });
    setToast("Preferences saved in UI preview (backend not connected yet).");
  };

  return (
    <AppShell pageTitle="Settings">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            Account &amp; Preferences
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Manage your profile, theme, language, and communication consent.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <Card className="space-y-4">
            <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
              Profile (Sample)
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Name" htmlFor="set-name">
                <Input
                  id="set-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>
              <FormField label="Email" htmlFor="set-email">
                <Input id="set-email" value={SAMPLE_USER.email} disabled />
              </FormField>
              <FormField label="Phone" htmlFor="set-phone">
                <Input
                  id="set-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </FormField>
              <FormField label="Location" htmlFor="set-loc">
                <Input
                  id="set-loc"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </FormField>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
              Appearance &amp; Language
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Theme" htmlFor="set-theme">
                <Select
                  id="set-theme"
                  value={theme ?? "system"}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </Select>
              </FormField>

              <FormField
                label="Language (Placeholder)"
                htmlFor="set-lang"
                hint="Multi-language support will connect with backend localisation."
              >
                <Select
                  id="set-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (Placeholder)</option>
                </Select>
              </FormField>
            </div>
          </Card>

          <Card className="space-y-2">
            <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
              Notifications, Consent &amp; Privacy
            </h3>
            <Switch
              id="set-email-notif"
              label="Project & quotation email updates"
              description="Receive approved quotations, invoices, and site-visit updates."
              checked={emailNotifications}
              onChange={setEmailNotifications}
            />
            <Switch
              id="set-mkt-consent"
              label="Promotional offers & announcements"
              description="Off by default. Only owner-approved campaigns are sent."
              checked={marketingConsent}
              onChange={setMarketingConsent}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
              <div>
                <p className="text-sm font-medium text-[var(--text)]">
                  Telegram Bot Link (Placeholder)
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Not connected yet — will link in Phase 7.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" disabled>
                Connect Telegram (Placeholder)
              </Button>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit">Save Preferences</Button>
          </div>
        </form>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </AppShell>
  );
}
