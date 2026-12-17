"use client";

import styles from "./page.module.scss";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import { MONTHS_OPTIONS } from "@/constants/monthsOptions.constant";
import { ProductionGeneralAnalysisCard } from "@/components/productionGeneralAnalysisCard";
import FiltersList from "@/components/filtersList";
import FilterDropdown from "@/components/ui/filterDropdown";
import EmployeeDropdown from "@/components/employeeDropdown";
import OpenMobileProvider from "@/providers/openMobile.provider";
import { TableList } from "@/components/lists/tableList";
import { EMPLOYEE_PRODUCTION_STATUS } from "@/constants/employeeProductionStatus.constant";
import { api } from "@/services/api";
import {
  IEmployeeProduction,
  IEmployeeProductionMonthlyAnalysisScore,
  IFormatedEmployeeProduction,
} from "@/types/employeeProduction.interface";
import { Suspense, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Link from "next/link";
import { useLoading } from "@/hooks/useLoading";

export default function IndividualProductionPage() {
  const [monthlyAnalysis, setMonthlyAnalysis] = useState<IEmployeeProductionMonthlyAnalysisScore | null>(null);
  const { setIsLoading } = useLoading();
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const tableHeads = ["FUNCIONÁRIO", "STATUS", "PROCESSOS PENDENTES", "FINALIZADO POR", "PONTOS", "AÇÕES"];

  useEffect(() => {
    const fetchEmployeeScore = async () => {
      setIsLoading(true);

      try {
        const data = await getEmployeeScore(month);

        setMonthlyAnalysis(data);
      } catch (e) {
        toast.error("Erro ao buscar funcionário com maior pontuação");
        console.error((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployeeScore();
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
                <EmployeeDropdown />
                <FilterDropdown placeholder={"Funcionário"} label={"Funcionário"} setValue={() => {}}>
                  <option value="" disabled={true} selected={true}>
                    Escolha um funcionário
                  </option>
                </FilterDropdown>
                <FilterDropdown placeholder={"Status"} label={"Status"} setValue={() => {}}>
                  <option value="" disabled={true} selected={true}>
                    Escolha um status
                  </option>
                  {EMPLOYEE_PRODUCTION_STATUS.map((s, index) => (
                    <option key={index} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </FilterDropdown>
              </FiltersList>
            </Suspense>
          </OpenMobileProvider>
          <div className="tableWrapper">
            <TableList tHeadValues={tableHeads} isListPopulated={true}>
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getEmployeesProductions(month);

        setEmployeesProductions(formatDataToList(data.data));
      } catch (e) {
        toast.error((e as Error).message);
      }
    };

    fetchData();
  }, [month]);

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
        <Link href={`individual/${production.uuid}`}>Visualizar</Link>
      </td>
    </tr>
  ));
}

async function getEmployeeScore(month: number): Promise<IEmployeeProductionMonthlyAnalysisScore> {
  const response = await api.get(`employeeProduction/monthly/completed/${month}`);

  const data = response.data;

  return data.data;
}

async function getEmployeesProductions(month: number): Promise<EmployeeProductionPayload> {
  const response = await api.get(`employeeProduction/monthly/${month}`, {
    withCredentials: true,
  });

  return response.data;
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
