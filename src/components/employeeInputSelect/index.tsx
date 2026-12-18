import SelectInput from "../ui/selectInput";
import { useState } from "react";
import { setQueryParams } from "@/utils/setQueryParams";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useFetch } from "@/hooks/useFetch";
import { Employee } from "@/types/employee.interface";
import { getOptions } from "@/utils/getOptions";

type EmployeeInputSelectProps = {
  targetFilter: "welderUuid" | "assistantUuid";
  employeeRole: "Soldador" | "Assistente";
};

export const EmployeeInputSelect = ({ targetFilter, employeeRole }: EmployeeInputSelectProps) => {
  const [employeeFilter, setEmployeeFilter] = useState("");
  const router = useRouter();
  const { data: employees } = useFetch<Employee[]>(`employee/filter?role=${employeeRole}`);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const employeesOptions = employees?.map((employee) => getOptions(employee.uuid, employee.name));

  const handleEmployeeChange = (value: string) => {
    setEmployeeFilter(value);
    const params = setQueryParams({ searchParams, key: targetFilter, value });
    router.push(`${pathname}?${params}`);
  };

  return (
    <SelectInput
      onChange={(e) => handleEmployeeChange(e.target.value)}
      value={employeeFilter}
      label={employeeRole}
      options={employeesOptions}
      defaultValue={"Selecione um soldador"}
    />
  );
};
