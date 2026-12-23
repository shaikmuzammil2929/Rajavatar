import fs from "node:fs";
import path from "node:path";

const catalogPath = path.resolve("src/lib/screensCatalog.ts");
const catalogRaw = fs.readFileSync(catalogPath, "utf8");
const match = catalogRaw.match(/export const SCREENS_CATALOG:\s*CatalogScreen\[\]\s*=\s*(\[[\s\S]*?\]);/);
if (!match) {
  throw new Error("Could not parse SCREENS_CATALOG from src/lib/screensCatalog.ts");
}
const catalog = JSON.parse(match[1]);

const ROLE_CATEGORIES = {
  MD1: "Managing Director 1",
  MD2: "Managing Director 2",
  ACC: "Accountant",
  PH: "Project Head",
  SS: "Site Supervisor",
  DE: "Delivery Executive",
  HR: "HR Administrator",
};

const entries = [
  {
    id: "screen-001",
    pageNumber: 1,
    slug: "screen-001",
    route: "/screens/screen-001",
    title: "Splash Screen",
    category: "Authentication",
    implemented: true,
    catalogIndex: null,
  },
  {
    id: "screen-002",
    pageNumber: 2,
    slug: "screen-002",
    route: "/screens/screen-002",
    title: "Login to Your Account",
    category: "Authentication",
    implemented: true,
    catalogIndex: null,
  },
  {
    id: "screen-003",
    pageNumber: 3,
    slug: "screen-003",
    route: "/screens/screen-003",
    title: "Select User Role",
    category: "Authentication",
    implemented: true,
    catalogIndex: null,
  },
];

catalog.forEach((sc, idx) => {
  const pageNumber = idx + 4;
  const num = String(pageNumber).padStart(3, "0");
  entries.push({
    id: `screen-${num}`,
    pageNumber,
    slug: `screen-${num}`,
    route: `/screens/screen-${num}`,
    title: sc.title,
    category: ROLE_CATEGORIES[sc.role] || sc.role,
    implemented: true,
    catalogIndex: idx,
  });
});

const outDir = path.resolve("src/data");
fs.mkdirSync(outDir, { recursive: true });

const manifestContent = `export interface ScreenSpec {
  id: string;
  pageNumber: number;
  slug: string;
  route: string;
  title: string;
  category: string;
  implemented: boolean;
  catalogIndex: number | null;
}

export const SCREENS_MANIFEST: ScreenSpec[] = ${JSON.stringify(entries, null, 2)};
`;

fs.writeFileSync(path.join(outDir, "screensManifest.ts"), manifestContent, "utf8");

const routesDir = path.resolve("src/app/screens");
for (const screen of entries) {
  const pageDir = path.join(routesDir, screen.slug);
  fs.mkdirSync(pageDir, { recursive: true });

  const pageCode = `import ScreenShell from "@/components/ScreenShell";
import { SCREENS_MANIFEST } from "@/data/screensManifest";

export default function Page() {
  const spec = SCREENS_MANIFEST.find((item) => item.slug === "${screen.slug}")!;
  return <ScreenShell spec={spec} />;
}
`;
  fs.writeFileSync(path.join(pageDir, "page.tsx"), pageCode, "utf8");
}

console.log(`Generated manifest and ${entries.length} dedicated routes.`);
