import React, { ChangeEvent } from "react";
import styles from "./styles.module.scss";
import { setQueryParams } from "@/utils/setQueryParams";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type FilterDropdownProps = {
  label: string;
  children: React.ReactNode;
  setValue: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  paramKey: string;
  placeholder?: string;
  options?: string[];
  value?: string;
};

/**
 * Base para filtro dropdown
 *
 * @param param0
 * @param param0.placeholder
 * @param param0.value
 * @param param0.setValue
 * @param param0.children
 * @constructor
 */
const FilterDropdownBase = ({ label, paramKey, placeholder, value, setValue, children }: FilterDropdownProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const handleDropdownChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const params = setQueryParams({
      searchParams: searchParams,
      key: paramKey,
      value: e.target.value,
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <label className={styles.filterDropdownContainer}>
      <span>
        <p>{label}</p>
      </span>
      <select
        value={value}
        onChange={(e) => handleDropdownChange(e)}
        name="filter-dropdown"
        className="filter-dropdown"
      >
        {children}
      </select>
    </label>
  );
};

export default FilterDropdownBase;
