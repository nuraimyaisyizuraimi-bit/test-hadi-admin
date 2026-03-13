"use client";

import { useEffect, useState } from "react";
import GlassPage from "@/components/GlassPage";
import GlassCard from "@/components/GlassCard";

type PolicyRecord = {
  id?: string;
  type: "privacy" | "terms";
  title: string;
  content: string;
  version?: string;
  updated_at?: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

const emptyPrivacy: PolicyRecord = {
  type: "privacy",
  title: "Privacy Policy",
  content: "",
  version: "1.0",
};

const emptyTerms: PolicyRecord = {
  type: "terms",
  title: "Terms & Conditions",
  content: "",
  version: "1.0",
};

export default function PoliciesPage() {
  const [privacy, setPrivacy] = useState<PolicyRecord>(emptyPrivacy);
  const [terms, setTerms] = useState<PolicyRecord>(emptyTerms);
  const [loading, setLoading] = useState(true);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingTerms, setSavingTerms] = useState(false);
  const [error, setError] = useState("");
  const [privacyMessage, setPrivacyMessage] = useState("");
  const [termsMessage, setTermsMessage] = useState("");

  const getToken = () =>
    localStorage.getItem("token") || localStorage.getItem("admin_token");

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/policies`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          Accept: "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to fetch policies");
      }

      const privacyPolicy =
        data?.find?.((item: PolicyRecord) => item.type === "privacy") ||
        emptyPrivacy;

      const termsPolicy =
        data?.find?.((item: PolicyRecord) => item.type === "terms") ||
        emptyTerms;

      setPrivacy({
        ...emptyPrivacy,
        ...privacyPolicy,
      });

      setTerms({
        ...emptyTerms,
        ...termsPolicy,
      });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch policies");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const savePrivacy = async () => {
    try {
      setSavingPrivacy(true);
      setPrivacyMessage("");
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/policies/privacy`, {
        method: "PUT",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          title: privacy.title,
          content: privacy.content,
          version: privacy.version,
          type: "privacy",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save privacy policy");
      }

      setPrivacy((prev) => ({
        ...prev,
        ...data,
      }));
      setPrivacyMessage("Privacy policy updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setPrivacyMessage(err.message);
      } else {
        setPrivacyMessage("Failed to save privacy policy");
      }
    } finally {
      setSavingPrivacy(false);
    }
  };

  const saveTerms = async () => {
    try {
      setSavingTerms(true);
      setTermsMessage("");
      setError("");

      const token = getToken();

      const res = await fetch(`${API_BASE_URL}/api/v1/admin/policies/terms`, {
        method: "PUT",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          title: terms.title,
          content: terms.content,
          version: terms.version,
          type: "terms",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to save terms");
      }

      setTerms((prev) => ({
        ...prev,
        ...data,
      }));
      setTermsMessage("Terms & conditions updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setTermsMessage(err.message);
      } else {
        setTermsMessage("Failed to save terms");
      }
    } finally {
      setSavingTerms(false);
    }
  };

  return (
    <GlassPage
      title="Policies"
      subtitle="Manage privacy policy, terms, and legal content"
    >
      <div className="space-y-6">
        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Policy Modules</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              2
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Privacy policy and terms content
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Privacy Version</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {privacy.version || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Current published privacy version
            </p>
          </GlassCard>

          <GlassCard>
            <p className="text-sm font-medium text-slate-500">Terms Version</p>
            <h3 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {terms.version || "-"}
            </h3>
            <p className="mt-2 text-xs text-slate-500">
              Current published terms version
            </p>
          </GlassCard>
        </section>

        {loading ? (
          <GlassCard>
            <p className="text-slate-600">Loading policies...</p>
          </GlassCard>
        ) : error ? (
          <GlassCard className="border-red-200 bg-red-50/80">
            <p className="text-red-600">{error}</p>
          </GlassCard>
        ) : (
          <section className="grid gap-6">
            <GlassCard>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                    Legal Content
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Privacy Policy
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Update the privacy policy shown in the Flutter app and public
                    website.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={savePrivacy}
                  disabled={savingPrivacy}
                  className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                >
                  {savingPrivacy ? "Saving..." : "Save Privacy Policy"}
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Title
                  </label>
                  <input
                    value={privacy.title}
                    onChange={(e) =>
                      setPrivacy((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Privacy Policy"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Version
                  </label>
                  <input
                    value={privacy.version || ""}
                    onChange={(e) =>
                      setPrivacy((prev) => ({ ...prev, version: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="1.0"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Content
                  </label>
                  <textarea
                    value={privacy.content}
                    onChange={(e) =>
                      setPrivacy((prev) => ({ ...prev, content: e.target.value }))
                    }
                    className="min-h-[260px] w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Enter privacy policy content..."
                  />
                </div>
              </div>

              {privacyMessage ? (
                <div
                  className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                    privacyMessage.toLowerCase().includes("success")
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border border-red-200 bg-red-50 text-red-600"
                  }`}
                >
                  {privacyMessage}
                </div>
              ) : null}
            </GlassCard>

            <GlassCard>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                    Legal Content
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Terms &amp; Conditions
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Manage the terms text, disclaimers, and version information
                    used by the app.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={saveTerms}
                  disabled={savingTerms}
                  className="rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(15,118,110,0.18)] transition hover:bg-teal-800 disabled:opacity-60"
                >
                  {savingTerms ? "Saving..." : "Save Terms"}
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Title
                  </label>
                  <input
                    value={terms.title}
                    onChange={(e) =>
                      setTerms((prev) => ({ ...prev, title: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Terms & Conditions"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Version
                  </label>
                  <input
                    value={terms.version || ""}
                    onChange={(e) =>
                      setTerms((prev) => ({ ...prev, version: e.target.value }))
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="1.0"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Content
                  </label>
                  <textarea
                    value={terms.content}
                    onChange={(e) =>
                      setTerms((prev) => ({ ...prev, content: e.target.value }))
                    }
                    className="min-h-[260px] w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-300 focus:ring-2 focus:ring-teal-100"
                    placeholder="Enter terms and conditions content..."
                  />
                </div>
              </div>

              {termsMessage ? (
                <div
                  className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                    termsMessage.toLowerCase().includes("success")
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border border-red-200 bg-red-50 text-red-600"
                  }`}
                >
                  {termsMessage}
                </div>
              ) : null}
            </GlassCard>
          </section>
        )}
      </div>
    </GlassPage>
  );
}