import Link from "next/link";
export default function NotFound() {
  return (
    <main className="container-x py-24 text-center">
      <h1 className="text-3xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-2 text-muted">The page may have moved. Browse current launches instead.</p>
      <Link href="/off-plan-projects/" className="btn btn-gold mt-6">See all launches</Link>
    </main>
  );
}
