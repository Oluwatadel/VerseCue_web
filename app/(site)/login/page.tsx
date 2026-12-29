import Link from "next/link";
import { accountReturnPath } from "../../../lib/account-navigation";
export default function LoginOptions({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const next = accountReturnPath(searchParams.next || null);
  return (
    <div className="container-x space-y-8 py-14">
      <header>
        <p className="eyebrow">Welcome to verseVIO</p>
        <h1 className="page-title">Sign in to verseVIO</h1>
        <p className="page-intro">
          Access your downloads, organisation, subscriptions and support.
        </p>
      </header>
      <div className="grid gap-6">
        <section className="glass space-y-5 rounded-xl p-7">
          <span className="badge">Users & churches</span>
          <h2 className="text-2xl font-semibold">User account</h2>
          <p className="leading-7 text-slate-600">
            Download the apps, manage your organisation, subscriptions, support
            requests and desktop activation.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              className="btn-primary"
              href={"/account/login?next=" + encodeURIComponent(next)}
            >
              User login
            </Link>
            <Link
              className="btn-secondary"
              href={"/account/register?next=" + encodeURIComponent(next)}
            >
              Create an account
            </Link>
          </div>
        </section>
      </div>
      <section className="glass space-y-4 rounded-xl p-7">
        <h2 className="text-xl font-semibold">
          Use two user accounts at the same time
        </h2>
        <p className="leading-7 text-slate-600">
          Open the second account in a separate browser profile or a private
          window. This keeps its account, billing and activation session
          independent. Two ordinary tabs in the same browser profile share one
          user sign-in.
        </p>
        <p className="text-sm leading-7 text-slate-500">
          In Chrome or Edge, press Ctrl + Shift + N for a private window. In
          Firefox, use Ctrl + Shift + P. Open this website there and choose User
          login. For two persistent sessions, use separate browser profiles.
        </p>
      </section>
    </div>
  );
}
