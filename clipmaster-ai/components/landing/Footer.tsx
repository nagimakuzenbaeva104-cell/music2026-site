import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const columns = [
  { title: "Product", links: [["Features", "/#features"], ["Pricing", "/#pricing"], ["Dashboard", "/dashboard"]] },
  { title: "Tools", links: [["Upload", "/dashboard/upload"], ["AI Shorts", "/dashboard/shorts"], ["Editor", "/dashboard/editor"]] },
  { title: "Account", links: [["Projects", "/dashboard/projects"], ["Settings", "/dashboard/settings"]] },
];

export function Footer() {
  return (
    <footer className="border-t border-ink-700">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-zinc-500">AI video editing for YouTube, TikTok and Instagram creators.</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold text-white">{col.title}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-zinc-400 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-700 py-6 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} ClipMaster AI · MVP preview
      </div>
    </footer>
  );
}
