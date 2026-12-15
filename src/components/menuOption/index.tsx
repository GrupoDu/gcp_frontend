"use client";

import styles from "./styles.module.scss";
import { IconType } from "react-icons";
import Link from "next/link";
import { useLoading } from "@/hooks/useLoading";
import { MenuLink, Sublink } from "@/constants/menuOptions.constant";
import { usePathname } from "next/navigation";

type MenuOptionsProps = {
  menuLink: MenuLink;
  onClick?: () => void;
};

const MenuOption = ({ menuLink, onClick }: MenuOptionsProps) => {
  const { setIsLoading } = useLoading();
  const pathname = usePathname();
  const { href, MenuIcon, menuTitle, pageName, sublinks } = menuLink;
  const isSelected = () => pageName === pathname.split("/")[1];
  const isSubSelected = (subName: string) => {
    return subName.toLowerCase() === pathname.split("/")[2];
  };

  const handleClick = () => {
    if (!isSelected) setIsLoading(true);

    onClick?.();
  };

  return (
    <>
      <Link
        href={href}
        onClick={handleClick}
        className={`${styles.menuOptionContainer} ${isSelected() && styles.selected}`}
      >
        <MenuIcon className={`${styles.menuIcon} ${isSelected() && styles.selected}`} />
        <h4 className={`${isSelected() && styles.selected}`}>{menuTitle}</h4>
      </Link>
      <DisplaySublinks sublinks={sublinks} isSubSelected={isSubSelected} />
    </>
  );
};

function DisplaySublinks({
  sublinks,
  isSubSelected,
}: {
  sublinks?: Sublink[];
  isSubSelected: (subName: string) => boolean;
}) {
  const pathname = usePathname();
  if (!sublinks || sublinks.length === 0) return;

  return (
    <ul className={styles.sublinksList}>
      {sublinks.map((s) => (
        <li className={`${styles.sublink} ${isSubSelected(s.sublinkName) && styles.selected}`}>
          <Link href={s.href} className={styles.link}>
            <span>{s.sublinkName}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default MenuOption;
