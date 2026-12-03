"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import {
  Checkbox,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/FormControls";
import { StatusChip } from "@/components/StatusChip";
import { PLACEHOLDER_BUSINESS_INFO } from "@/mocks/data";
import { submitSiteVisitRequest } from "@/services/enquiries";
import { ServiceCategory } from "@/types";

/** Contact and site-visit request page; submissions always remain "pending confirmation". */
export default function ContactPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("Apartment");
  const [service, setService] = useState<ServiceCategory>("Living Room");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("11:00 AM");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!phone.trim()) next.phone = "Please enter your phone number.";
    if (!email.trim() || !email.includes("@"))
      next.email = "Please enter a valid email address.";
    if (!location.trim()) next.location = "Please enter your city or area.";
    if (!preferredDate) next.preferredDate = "Please select a preferred date.";
    if (!consent)
      next.consent = "Please confirm consent so our team can contact you.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await submitSiteVisitRequest({
        name,
        phone,
        email,
        location,
        propertyType,
        service,
        preferredDate,
        preferredTime,
        notes,
        consentGiven: consent,
      });
      setSubmittedId(res.id);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell pageTitle="Contact & Consultation">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            Contact &amp; Site Visit Request
          </h2>
          <p className="text-sm text-[var(--muted)]">
            All consultation and site-visit requests are reviewed by our team
            and remain pending confirmation until approved.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <Card className="space-y-3">
              <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
                Studio Details (Placeholders)
              </h3>
              <div className="space-y-2.5 text-xs text-[var(--muted)]">
                <p className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  <span>{PLACEHOLDER_BUSINESS_INFO.phone}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  <span>{PLACEHOLDER_BUSINESS_INFO.email}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  <span>{PLACEHOLDER_BUSINESS_INFO.address}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  <span>{PLACEHOLDER_BUSINESS_INFO.workingHours}</span>
                </p>
              </div>
            </Card>

            <Card className="flex h-52 flex-col items-center justify-center bg-[var(--surface-alt)]/60 text-center">
              <MapPin className="mb-2 h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--text)]">
                Showroom Map Placeholder
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                [PLACEHOLDER: owner to supply map embed or coordinates]
              </p>
            </Card>
          </div>

          <Card className="lg:col-span-3">
            {submittedId ? (
              <div className="space-y-4 py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--amber)]/15 text-[var(--amber)]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <StatusChip status="pending_confirmation" />
                  <h3 className="pt-2 font-serif-heading text-xl font-semibold text-[var(--text)]">
                    Request Received — Pending Confirmation
                  </h3>
                  <p className="mx-auto max-w-md text-xs text-[var(--muted)]">
                    Reference ID: <strong>{submittedId}</strong>. Your site
                    visit request is <strong>pending confirmation</strong> by
                    our owner/team and is not yet booked.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmittedId(null)}
                >
                  Submit another request
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
                  Request a Consultation or Site Visit
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label="Full Name"
                    htmlFor="sv-name"
                    required
                    error={errors.name}
                  >
                    <Input
                      id="sv-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                    />
                  </FormField>

                  <FormField
                    label="Phone Number"
                    htmlFor="sv-phone"
                    required
                    error={errors.phone}
                  >
                    <Input
                      id="sv-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                    />
                  </FormField>

                  <FormField
                    label="Email"
                    htmlFor="sv-email"
                    required
                    error={errors.email}
                  >
                    <Input
                      id="sv-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </FormField>

                  <FormField
                    label="Location / Area"
                    htmlFor="sv-location"
                    required
                    error={errors.location}
                  >
                    <Input
                      id="sv-location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City / neighbourhood"
                    />
                  </FormField>

                  <FormField label="Property Type" htmlFor="sv-prop">
                    <Select
                      id="sv-prop"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Independent House / Villa">
                        Independent House / Villa
                      </option>
                      <option value="Commercial / Office">
                        Commercial / Office
                      </option>
                    </Select>
                  </FormField>

                  <FormField label="Service" htmlFor="sv-service">
                    <Select
                      id="sv-service"
                      value={service}
                      onChange={(e) =>
                        setService(e.target.value as ServiceCategory)
                      }
                    >
                      <option value="Living Room">Living Room</option>
                      <option value="Kitchen">Modular Kitchen</option>
                      <option value="Wardrobe">Custom Wardrobe</option>
                      <option value="Bedroom">Bedroom Interiors</option>
                      <option value="Furniture">Custom Furniture</option>
                      <option value="Residential">Full Residential</option>
                      <option value="Commercial">Commercial</option>
                    </Select>
                  </FormField>

                  <FormField
                    label="Preferred Date"
                    htmlFor="sv-date"
                    required
                    error={errors.preferredDate}
                  >
                    <Input
                      id="sv-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Preferred Time" htmlFor="sv-time">
                    <Select
                      id="sv-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="04:30 PM">04:30 PM</option>
                    </Select>
                  </FormField>
                </div>

                <FormField label="Project Notes" htmlFor="sv-notes">
                  <Textarea
                    id="sv-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share room details, measurements (optional), or questions..."
                  />
                </FormField>

                <div className="space-y-1">
                  <Checkbox
                    id="sv-consent"
                    label="I consent to Interiors And Furniture contacting me regarding this consultation request."
                    checked={consent}
                    onChange={setConsent}
                  />
                  {errors.consent && (
                    <p role="alert" className="text-[11px] font-medium text-[var(--red)]">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <Button type="submit" disabled={submitting}>
                  {submitting
                    ? "Submitting..."
                    : "Request Consultation (Pending Confirmation)"}
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
