import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ padding: "calc(var(--header-height) + var(--space-8)) var(--gutter) var(--space-8)", minHeight: "70vh" }}>
      <p className="t-annotation">404</p>
      <h1 className="t-display" style={{ fontSize: "var(--fs-h1)" }}>
        Page not found
      </h1>
      <p style={{ marginTop: "var(--space-5)" }}>
        <Link href="/">Return to the entrance</Link>
      </p>
    </div>
  );
}
