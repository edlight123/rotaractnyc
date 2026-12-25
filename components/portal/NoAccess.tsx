import Link from 'next/link';

/** Shown when a signed-in member opens a page their role can't use. */
export default function NoAccess({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-lg py-20">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
        You don&apos;t have access to this page
      </h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">{message}</p>
      <Link href="/portal" className="btn-sm btn-primary mt-6 inline-flex">
        Go to the dashboard
      </Link>
    </div>
  );
}
