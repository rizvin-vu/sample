export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
      <p className="text-sm font-medium tracking-widest text-neutral-500">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Site not found</h1>
      <p className="max-w-md text-neutral-600">
        This address isn&apos;t connected to a published website.
      </p>
    </main>
  );
}
