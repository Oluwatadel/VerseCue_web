"use client";
import ChurchLocationFields from "../../components/ChurchLocationFields";
import { FormEvent, useEffect, useState } from "react";
import { useConfirmation } from "../../components/useConfirmation";
import AccountTable, { type AccountReport } from "../components/AccountTable";
import ExpiryCountdown from "../../components/ExpiryCountdown";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "../../components/Logo";
type Account = AccountReport & {
  id: string;
  email: string;
  organisation_name: string;
  downloads: number;
  status: string;
  device_name: string | null;
  device_id: string | null;
};
type License = {
  id: string;
  owner_email: string;
  account_id: string | null;
  status: string;
  access_kind: "standard" | "complimentary";
  device_id: string | null;
  expires_at: string | null;
};
export default function LicenseAdmin() {
  const { confirm: askConfirmation, confirmationDialog } = useConfirmation();
  const [locationAccount, setLocationAccount] = useState<AccountReport | null>(
    null,
  );
  const [expectedModelKeyId, setExpectedModelKeyId] = useState("");
  const [signingIssues, setSigningIssues] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/admin/activation-status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.checks) {
          setSigningIssues(
            Object.keys(data.checks).filter((key) => !data.checks[key]),
          );
          setExpectedModelKeyId(data.expectedModelKeyId || "");
        }
      })
      .catch(() => {});
  }, []);
  const [resetUrl, setResetUrl] = useState("");
  async function resetPassword(email: string) {
    if (
      !(await askConfirmation({
        title: "Create password reset link?",
        message:
          "Verify the account owner before sharing this private, one-use link. It expires in one hour.",
        confirmLabel: "Create reset link",
      }))
    )
      return;
    setBusy(true);
    setError("");
    setResetUrl("");
    try {
      const response = await fetch("/api/admin/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setResetUrl(result.resetUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create reset link.");
    } finally {
      setBusy(false);
    }
  }
  const [accessKind, setAccessKind] = useState("standard");
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]),
    [licenses, setLicenses] = useState<License[]>([]),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    const response = await fetch("/api/admin/licenses", { cache: "no-store" });
    if (response.status === 401) {
      router.replace("/admin/login?next=/admin/licenses");
      return;
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setAccounts(data.accounts);
    setLicenses(data.licenses);
  }
  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);
  async function action(body: Record<string, unknown>) {
    if (
      ["issue", "grant-free"].includes(String(body.action)) &&
      !(await askConfirmation({
        title: "Confirm AI access grant",
        message:
          "This grants or replaces account-specific AI access for " +
          String(body.email) +
          ". The recipient receives an activation email. Computer restrictions still apply.",
        confirmLabel: "Grant access",
      }))
    )
      return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage(data.message);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }
  function issue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    action({
      action: accessKind === "complimentary" ? "grant-free" : "issue",
      email: data.get("email"),
      expiresAt: data.get("expiry")
        ? new Date(String(data.get("expiry"))).toISOString()
        : null,
    });
  }
  async function change(kind: string, id: string) {
    if (
      !(await askConfirmation({
        title: "Confirm account access change",
        message:
          kind === "reset-device"
            ? "Revoke the old activation, sign out existing sessions and unlock this account for a replacement computer? Grant account access again after the reset."
            : "Apply this account/licence change? It may stop AI access or sign out the user. Free presentation features remain separate.",
        confirmLabel: "Apply change",
      }))
    )
      return;
    await action({ action: kind, id });
  }
  return (
    <div className="container-x py-8">
      {confirmationDialog}
      <h1 className="page-title">Accounts & activation</h1>
      <p className="page-intro">
        Grant AI transcription, automatic verse detection and Phone microphone
        to an account email. The signed-in desktop app checks access online
        automatically. No activation keys are generated or shared. Leave expiry
        blank for ongoing access; computer limits and revocation still apply.
      </p>
      {signingIssues.length > 0 && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-900"
        >
          Activation signing needs configuration. Set or correct{" "}
          {signingIssues.join(", ")} in the website hosting environment, then
          redeploy. Use the existing production keys that match the installed
          app.{" "}
          {expectedModelKeyId && (
            <>
              Expected MODEL_KEY_ID: <code>{expectedModelKeyId}</code>.
            </>
          )}
        </p>
      )}
      <form
        onSubmit={issue}
        className="glass mt-7 flex flex-wrap items-end gap-4 rounded-xl p-6"
      >
        <label className="field-label grow">
          Account email
          <input
            name="email"
            type="email"
            required
            className="input mt-2"
            autoComplete="off"
          />
        </label>
        <label className="field-label">
          Access type
          <select
            aria-label="Access type"
            value={accessKind}
            onChange={(e) => setAccessKind(e.target.value)}
            className="input mt-2"
          >
            <option value="standard">Standard AI access</option>
            <option value="complimentary">Complimentary AI access</option>
          </select>
        </label>
        <label className="field-label">
          Optional licence expiry
          <input name="expiry" type="datetime-local" className="input mt-2" />
        </label>
        <button disabled={busy} className="btn-primary">
          {accessKind === "complimentary"
            ? "Grant complimentary AI access"
            : "Grant AI access"}
        </button>
      </form>
      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-700"
        >
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-5 rounded-xl bg-blue-400/10 p-4">
          {message}
        </p>
      )}
      {resetUrl && (
        <section className="glass mt-5 rounded-xl p-5">
          <h2 className="font-semibold">
            Private password reset link · expires in one hour
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Send privately to the verified account owner. This does not change
            their password until they use it.
          </p>
          <input
            aria-label="Password reset link"
            readOnly
            value={resetUrl}
            className="input mt-3"
            onFocus={(e) => e.target.select()}
          />
          <button
            className="btn-secondary mt-3"
            onClick={() =>
              navigator.clipboard
                .writeText(resetUrl)
                .then(() => setMessage("Reset link copied."))
                .catch(() => setError("Select and copy the link above."))
            }
          >
            Copy reset link
          </button>
          <button
            className="btn-secondary ml-3"
            onClick={() => setResetUrl("")}
          >
            Hide link
          </button>
        </section>
      )}
      {locationAccount && (
        <section className="glass mt-6 rounded-xl p-5">
          <h2 className="text-lg font-semibold">
            Church location · {locationAccount.email}
          </h2>
          <form
            key={locationAccount.id}
            className="mt-4 space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                const response = await fetch("/api/admin/church-location", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    id: locationAccount.id,
                    churchLocation: Object.fromEntries(
                      ["country", "region", "city", "address"].map((key) => [
                        key,
                        fields.get("location_" + key) || "",
                      ]),
                    ),
                  }),
                });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error);
                setMessage(result.message);
                setLocationAccount(null);
                await load();
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <ChurchLocationFields value={locationAccount.church_location} />
            <button className="btn-primary" disabled={busy}>
              Save church location
            </button>
            <button
              className="btn-secondary ml-3"
              type="button"
              onClick={() => setLocationAccount(null)}
            >
              Cancel
            </button>
          </form>
        </section>
      )}
      <div className="mt-10">
        <AccountTable
          accounts={accounts}
          actions={(a) => (
            <div className="flex flex-wrap gap-2">
              <button
                disabled={busy}
                className="btn-secondary px-3 py-2 text-xs"
                onClick={() => setLocationAccount(a)}
              >
                Edit church location
              </button>
              <button
                disabled={busy}
                className="btn-secondary px-3 py-2 text-xs"
                onClick={() => resetPassword(a.email)}
              >
                Password reset link
              </button>
              <button
                disabled={busy}
                className="btn-secondary px-3 py-2 text-xs"
                onClick={() => change("reset-device", a.id)}
              >
                Reset computer
              </button>
              <button
                disabled={busy}
                className="btn-secondary px-3 py-2 text-xs"
                onClick={() =>
                  change(a.status === "active" ? "block" : "unblock", a.id)
                }
              >
                {a.status === "active" ? "Block account" : "Unblock account"}
              </button>
            </div>
          )}
        />
      </div>
      <section className="mt-8">
        <h2 className="text-xl font-semibold">AI access licences</h2>
        <div className="table-scroll mt-4">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Access</th>
                <th>Status</th>
                <th>Expiry</th>
                <th>Countdown</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {licenses.map((l) => (
                <tr key={l.id}>
                  <td>{l.owner_email}</td>
                  <td>
                    {l.access_kind === "complimentary"
                      ? "Complimentary"
                      : "Standard AI"}
                  </td>
                  <td>{l.status}</td>
                  <td>
                    {l.expires_at
                      ? new Date(l.expires_at).toLocaleString()
                      : "No expiry"}
                  </td>
                  <td>
                    <ExpiryCountdown
                      expiresAt={l.expires_at}
                      active={l.status === "active"}
                    />
                  </td>
                  <td>
                    {l.status === "active" && (
                      <button
                        disabled={busy}
                        className="btn-secondary px-3 py-2 text-xs"
                        onClick={() => change("revoke", l.id)}
                      >
                        Revoke AI access
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!licenses.length && (
                <tr>
                  <td colSpan={6}>No AI licences yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
