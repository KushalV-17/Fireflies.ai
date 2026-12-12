import Link from "next/link";

export default function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="fireflies-brand" aria-label="Fireflies home">
      <svg viewBox="0 0 32 36" width="27" height="30" aria-hidden="true">
        <path d="M3 2h12v12H3z" fill="#b957a0" />
        <path d="M18 2h5a9 9 0 0 1 9 9v3H18z" fill="#df79be" />
        <path d="M3 17h12v19H11a8 8 0 0 1-8-8z" fill="#a74899" />
        <path d="M18 17h12v12H18z" fill="#cd63ac" />
      </svg>
      <span>
        fireflies<span className="brand-domain">.ai</span>
      </span>
    </Link>
  );
}
