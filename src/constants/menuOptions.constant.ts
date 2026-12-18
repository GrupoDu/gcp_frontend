import { IoMdClipboard } from "react-icons/io";
import { LuGoal } from "react-icons/lu";
import { MdDashboard } from "react-icons/md";
import { FaUserCog } from "react-icons/fa";
import { GrAnalytics, GrUserWorker } from "react-icons/gr";
import { IconType } from "react-icons";

export interface Sublink {
  sublinkName: string;
  pageName: string;
  href: string;
}

export interface MenuLink {
  MenuIcon: IconType;
  pageName: string;
  href: string;
  menuTitle: string;
  sublinks?: Sublink[];
}

const DEFAULT_URL = (pathname: string) => `${pathname}?page=1&pageSize=10`;

export const SUPERVISOR_PAGES: MenuLink[] = [
  {
    MenuIcon: IoMdClipboard,
    pageName: "producao",
    href: "/producao",
    menuTitle: "Produção",
    sublinks: [
      {
        sublinkName: "Pontuação",
        pageName: "pontuacao",
        href: "/producao/pontuacao",
      },
      {
        sublinkName: "Soldadores",
        pageName: "soldadores",
        href: DEFAULT_URL("/producao/soldadores"),
      },
      {
        sublinkName: "Assistentes",
        pageName: "assistentes",
        href: DEFAULT_URL("/producao/assistentes"),
      },
    ],
  },
  {
    MenuIcon: LuGoal,
    pageName: "metas",
    href: DEFAULT_URL("/metas"),
    menuTitle: "Metas",
  },
];

export const ADMIN_PAGES: MenuLink[] = [
  {
    MenuIcon: MdDashboard,
    pageName: "dashboard",
    href: "/dashboard",
    menuTitle: "Dashboard",
  },
  {
    MenuIcon: IoMdClipboard,
    pageName: "producao",
    href: "/producao",
    menuTitle: "Produção",
    sublinks: [
      {
        sublinkName: "Pontuação",
        pageName: "pontuacao",
        href: "/producao/pontuacao",
      },
      {
        sublinkName: "Soldadores",
        pageName: "soldadores",
        href: DEFAULT_URL("/producao/soldadores"),
      },
      {
        sublinkName: "Assistentes",
        pageName: "assistentes",
        href: DEFAULT_URL("/producao/assistentes"),
      },
    ],
  },
  {
    MenuIcon: LuGoal,
    pageName: "metas",
    href: DEFAULT_URL("/metas"),
    menuTitle: "Metas",
  },
  {
    MenuIcon: FaUserCog,
    pageName: "usuarios",
    href: "/usuarios",
    menuTitle: "Usuários",
  },
  {
    MenuIcon: GrUserWorker,
    pageName: "funcionarios",
    href: "/funcionarios",
    menuTitle: "Funcionários",
  },
  {
    MenuIcon: GrAnalytics,
    pageName: "analises",
    href: "/analises",
    menuTitle: "Análises",
  },
] as const;
