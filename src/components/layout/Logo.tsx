import Link from "next/link";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center" aria-label="The Digital Pasal home">
      <span className={inverted ? "inline-flex rounded-xl bg-background px-3 py-2" : "inline-flex"}>
        <img
          src="/images/logo.png"
          alt="The Digital Pasal"
          width={900}
          height={149}
          className="h-8 w-auto sm:h-10"
        />
      </span>
    </Link>
  );
}
