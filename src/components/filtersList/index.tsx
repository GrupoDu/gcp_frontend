"use client";

import React, { CSSProperties } from "react";
import styles from "./styles.module.scss";
import { FaPlus } from "react-icons/fa";
import LinkButton from "../linkButton";
import { IoFilter } from "react-icons/io5";
import { useOpenMobile } from "@/hooks/useOpenMobile";
import { AiOutlineClear } from "react-icons/ai";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isNotPageParams } from "@/utils/isNotPageParams";
import { getSearchParams } from "@/utils/getSearchParams";

type FiltersListProps = {
  children: React.ReactNode;
  hrefButton: string;
  buttonLabel: string;
  filterFunc?: () => void;
  style?: CSSProperties;
};

function clearFilters(searchParams: URLSearchParams) {
  const params = getSearchParams(searchParams);

  params.forEach((_, key) => {
    if (isNotPageParams(key)) params.delete(key);
  });

  return params.toString();
}

/**
 * Componente container de filtros
 *
 * @param param0
 * @param param0.buttonLabel - Texto dentro de botão de ação
 * @param param0.children - Conteúdo wrapped
 * @param param0.filterFunc - Função que roda no filtro.
 * @param param0.hrefButton - Href do button
 * @param param0.style - Estilos custom
 * @constructor
 */
const FiltersList = ({ buttonLabel, children, filterFunc, hrefButton, style }: FiltersListProps) => {
  const { setOpenMobile, openMobile } = useOpenMobile();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const handleClear = () => {
    const params = clearFilters(searchParams);
    router.push(`${pathname}?${params}`);
  };

  return (
    <div style={style} className={`${styles.filtersListContainer} filter`}>
      <div className={styles.desktopFilters}>
        {children}
        <label className={styles.filterButton}>
          <span>Limpar Filtros</span>
          <button type="button" onClick={handleClear}>
            <AiOutlineClear size={20} />
          </button>
        </label>
        <label className={styles.addButton}>
          <span>{buttonLabel}</span>
          <LinkButton href={hrefButton} color="black" useFullWidth={true}>
            <FaPlus color={"white"} />
            <span>Adicionar</span>
          </LinkButton>
        </label>
      </div>
      <div className={styles.mobileFilters}>
        <span>Filtros</span>
        <button onClick={() => setOpenMobile(!openMobile)} type="button">
          <IoFilter />
        </button>
      </div>
    </div>
  );
};

export default FiltersList;
