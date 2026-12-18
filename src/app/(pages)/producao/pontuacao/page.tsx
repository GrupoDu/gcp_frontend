"use client";

import styles from "./page.module.scss";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import { MONTHS_OPTIONS } from "@/constants/monthsOptions.constant";
import { ProductionGeneralAnalysisCard } from "@/components/productionGeneralAnalysisCard";
import FiltersList from "@/components/filtersList";
import FilterDropdownBase from "@/components/ui/filterDropdown";
import OpenMobileProvider from "@/providers/openMobile.provider";
import { TableList } from "@/components/lists/tableList";
import { EMPLOYEE_PRODUCTION_STATUS } from "@/constants/employeeProductionStatus.constant";
import { api } from "@/services/api";
import {
  IEmployeeProduction,
  IEmployeeProductionFilters,
  IEmployeeProductionMonthlyAnalysisScore,
  IFormatedEmployeeProduction,
} from "@/types/employeeProduction.interface";
import { Suspense, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Link from "next/link";
import { useLoading } from "@/hooks/useLoading";
import { useSearchParams } from "next/navigation";
import { Employee } from "@/types/employee.interface";
import getEmployees from "@/utils/getEmployees";

export default function IndividualProductionPage() {
  const [monthlyAnalysis, setMonthlyAnalysis] = useState<IEmployeeProductionMonthlyAnalysisScore | null>(null);
  const { setIsLoading } = useLoading();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const tableHeads = ["FUNCIONÁRIO", "STATUS", "PROCESSOS PENDENTES", "FINALIZADO POR", "PONTOS", "AÇÕES"];

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        const fetchedAnalysis = await getEmployeeScore(month);
        const { employees } = await getEmployees();

        setMonthlyAnalysis(fetchedAnalysis);
        setEmployees(employees ?? []);
      } catch (e) {
        toast.error("Erro ao buscar funcionário com maior pontuação");
        console.error((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [month]);

  return (
    <div className={"pageContainer"}>
      <PageHeader HeaderIcon={FaRegIdBadge} headerTitle={"Produção Individual"} />
      <main className="mainContainer">
        <div className={styles.monthPickerContainer}>
          <h3>Mês:</h3>
          <select
            className={styles.monthPicker}
            defaultValue={month}
            name="monthPicker"
            onChange={(e) => setMonth(new Date(e.target.value).getMonth() + 1)}
          >
            {MONTHS_OPTIONS.map((month, index) => (
              <option key={index} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.monthlyGeneralAnalysis}>
          <ProductionGeneralAnalysisCard
            title={"Pontuação Mensal Total"}
            value={`${monthlyAnalysis?.monthlyFullPoints ?? 0} Pontos`}
          />
          <ProductionGeneralAnalysisCard
            title={"Total de produções finalizadas"}
            value={`${monthlyAnalysis?.completedProduction ?? 0} Produções`}
          />
          <ProductionGeneralAnalysisCard
            title={"Maior pontuação >"}
            value={
              monthlyAnalysis?.employeeScoring[0] ? monthlyAnalysis?.employeeScoring[0].employeeName : "Funcionário"
            }
            titleLink={`pontuacao/analise?month=${month}`}
          />
        </div>
        <div className={styles.listContainer}>
          <OpenMobileProvider>
            <Suspense>
              <FiltersList hrefButton={"pontuacao/add"} buttonLabel={"Adiciona produção"}>
                <FilterDropdownBase paramKey={"employeeRole"} label={"Cargo"} setValue={() => {}}>
                  <option value="">Todos</option>
                  <option value="Soldador">Soldador</option>
                  <option value="Assistente">Assistente</option>
                </FilterDropdownBase>
                <FilterDropdownBase paramKey={"employeeUuid"} label={"Funcionário"} setValue={() => {}}>
                  <option value="">Todos</option>
                  {employees.map((e) => (
                    <option value={e.uuid}>{e.name}</option>
                  ))}
                </FilterDropdownBase>
                <FilterDropdownBase paramKey={"status"} label={"Status"} setValue={() => {}}>
                  <option value="" selected={true}>
                    Todos
                  </option>
                  {EMPLOYEE_PRODUCTION_STATUS.map((s, index) => (
                    <option key={index} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </FilterDropdownBase>
              </FiltersList>
            </Suspense>
          </OpenMobileProvider>
          <div className="tableWrapper">
            <TableList heads={tableHeads} isListPopulated={true}>
              <DisplayEmployeesProductionsList month={month} />
            </TableList>
          </div>
        </div>
      </main>
    </div>
  );
}

type EmployeeProductionPayload = {
  data: IEmployeeProduction[];
  message: string;
};

function DisplayEmployeesProductionsList({ month }: { month: number }) {
  const [employeesProductions, setEmployeesProductions] = useState<IFormatedEmployeeProduction[]>([]);
  const searchParams = useSearchParams();
  const employeeRole = searchParams.get("employeeRole");
  const employeeUuid = searchParams.get("employeeUuid");
  const status = searchParams.get("status");

  useEffect(() => {
    const fetchData = async () => {
      const filters: IEmployeeProductionFilters = {
        employeeRole,
        employeeUuid,
        status,
      };

      try {
        const data = await getEmployeesProductions(month, filters);

        setEmployeesProductions(formatDataToList(data.data));
      } catch (e) {
        toast.error((e as Error).message);
      }
    };

    fetchData();
  }, [month, employeeRole, status, employeeUuid]);

  if (employeesProductions.length === 0) {
    return (
      <div className={styles.productionNotFound}>
        <h3>Nenhuma produção encontrada</h3>
      </div>
    );
  }

  return employeesProductions.map((production) => (
    <tr key={production.uuid}>
      <td>{production.responsibleEmployeeName}</td>
      <td>{production.status}</td>
      <td>{`${production.pendingSteps} Processos`}</td>
      <td>{production.completedEmployeeName}</td>
      <td>{production.points}</td>
      <td>
        <Link className={styles.actionButton} href={`pontuacao/${production.uuid}`}>
          Visualizar
        </Link>
      </td>
    </tr>
  ));
}

async function getEmployeeScore(month: number): Promise<IEmployeeProductionMonthlyAnalysisScore> {
  const response = await api.get(`employeeProduction/monthly/completed/${month}`);

  const data = response.data;

  return data.data;
}

async function getEmployeesProductions(
  month: number,
  filters: IEmployeeProductionFilters,
): Promise<EmployeeProductionPayload> {
  const filterEntries = Object.entries(filters);
  const hasFilters = filterEntries.some(([_, value]) => value !== null && value.trim !== "");

  const filterParams = setEmployeeProductionFiltersParams(filters);

  const filterEndpoint = hasFilters ? `filtered?${filterParams.toString()}` : ``;

  const response = await api.get(`employeeProduction/monthly/${month}/${filterEndpoint}`, {
    withCredentials: true,
  });

  return response.data;
}

function setEmployeeProductionFiltersParams(filters: IEmployeeProductionFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value.trim !== "") {
      params.set(key, value);
    }
  });

  return params;
}

function formatDataToList(employeesProduction: IEmployeeProduction[]): IFormatedEmployeeProduction[] {
  return employeesProduction.map((production) => ({
    uuid: production.uuid,
    responsibleEmployeeName: production.responsibleEmployee.name,
    isOverdue: production.isOverdue,
    pendingSteps: production.productionSteps.filter((s) => !s.isDone).length,
    points: production.points,
    status: production.status,
    completedEmployeeName: production.completedByEmployee?.name ?? "Ainda não finalizado",
  }));
}
