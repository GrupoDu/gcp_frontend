"use client";

import styles from "./page.module.scss";
import { api } from "@/services/api";
import Link from "next/link";
import { TableList } from "@/components/lists/tableList";
import {
  IEmployeeProductionMonthlyAnalysisScore,
  IEmployeeProductionScore,
} from "@/types/employeeProduction.interface";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";

async function getProductionScoring(month: number): Promise<IEmployeeProductionMonthlyAnalysisScore | null> {
  const response = await api.get(`employeeProduction/monthly/completed/${month}`, { withCredentials: true });

  const data = response.data;
  return data.data as IEmployeeProductionMonthlyAnalysisScore;
}

export default function ScorePage() {
  const searchParams = useSearchParams();
  const month = Number(searchParams.get("month")) ?? new Date().getMonth();
  const [productionScore, setProductionScore] = useState<IEmployeeProductionMonthlyAnalysisScore | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getProductionScoring(month);

        setProductionScore(data);
      } catch (e) {
        toast.error("Erro ao buscar pontuação dos funcionários.");
        console.error((e as Error).message);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={"pageContainer"}>
      <PageHeader HeaderIcon={FaRegIdBadge} headerTitle={"Desempenho de Produção"} />
      <main className="mainContainer">
        <Link href={"/producao/individual"} className={styles.backButton}>
          Voltar
        </Link>
        <DisplayScore employeeScoring={productionScore?.employeeScoring} />
      </main>
    </div>
  );
}

function DisplayScore({ employeeScoring }: { employeeScoring?: IEmployeeProductionScore[] }) {
  const tableHeads = [
    "FUNCIONÁRIO",
    "PONTUAÇÃO TOTAL",
    "EXTRA",
    "PERDIDOS",
    "RESPONSÁVEL POR",
    "PRODUÇÕES FINALIZADAS",
  ];

  if (!employeeScoring || employeeScoring.length < 1) return <ScoreNotFound />;

  return (
    <TableList tHeadValues={tableHeads} isListPopulated={true}>
      {employeeScoring.map((score) => (
        <tr>
          <td>{score.employeeName}</td>
          <td>{score.totalPoints} Pontos</td>
          <td>+ {score.extraGains} Pontos</td>
          <td>- {score.lostPoints} Pontos</td>
          <td>{score.responsibleProductionQuantity} Produções</td>
          <td>{score.totalCompletedProduction} Produções</td>
        </tr>
      ))}
    </TableList>
  );
}

function ScoreNotFound() {
  return (
    <div className={styles.notFound}>
      <h4>Pontuação dos funcionários não encontradas para o mês solicitado</h4>
    </div>
  );
}
