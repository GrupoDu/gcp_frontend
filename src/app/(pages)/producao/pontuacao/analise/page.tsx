"use client";

import styles from "./page.module.scss";
import { api } from "@/services/api";
import Link from "next/link";
import { TableList } from "@/components/lists/tableList";
import {
  IEmployeeProductionMonthlyAnalysisScore,
} from "@/types/employeeProduction.interface";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import { Suspense, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";
import { Typography } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts";

const MONTHLY_ANALYSIS_INIT: IEmployeeProductionMonthlyAnalysisScore = {
  completedProduction: 0,
  monthlyFullPoints: 0,
  employeeScoring: [],
};

async function getProductionScoring(month: number): Promise<IEmployeeProductionMonthlyAnalysisScore | null> {
  const response = await api.get(`employeeProduction/monthly/completed/${month}`, { withCredentials: true });

  const data = response.data;
  return data.data as IEmployeeProductionMonthlyAnalysisScore;
}

export default function ScorePage() {
  const [productionScore, setProductionScore] =
    useState<IEmployeeProductionMonthlyAnalysisScore>(MONTHLY_ANALYSIS_INIT);

  return (
    <div className={"pageContainer"}>
      <PageHeader HeaderIcon={FaRegIdBadge} headerTitle={"Desempenho de Produção"} />
      <main className="mainContainer">
        <Link href={"/producao/pontuacao"} className={styles.backButton}>
          Voltar
        </Link>
        <div className={styles.listCustomWrapper}>
          <Suspense>
            <DisplayScore productionScore={productionScore} setProductionScore={setProductionScore} />
          </Suspense>
        </div>
        <DisplayCharts employeesProduction={productionScore} />
      </main>
    </div>
  );
}

type DisplayScoreProps = {
  setProductionScore: (value: IEmployeeProductionMonthlyAnalysisScore) => void;
  productionScore: IEmployeeProductionMonthlyAnalysisScore;
};

function DisplayScore({ setProductionScore, productionScore }: DisplayScoreProps) {
  const searchParams = useSearchParams();
  const month = Number(searchParams.get("month")) ?? new Date().getMonth();
  const tableHeads = [
    "FUNCIONÁRIO",
    "PONTUAÇÃO TOTAL",
    "EXTRA",
    "PERDIDOS",
    "RESPONSÁVEL POR",
    "PRODUÇÕES FINALIZADAS",
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getProductionScoring(month);

        if (!data) {
          toast.error("Dados não encontrados.");
          return;
        }

        setProductionScore(data);
      } catch (e) {
        toast.error("Erro ao buscar pontuação dos funcionários.");
        console.error((e as Error).message);
      }
    };

    fetchData();
  }, [month]);

  if (!productionScore?.employeeScoring || productionScore?.employeeScoring.length < 1) return <ScoreNotFound />;

  return (
    <TableList tHeadValues={tableHeads} isListPopulated={true}>
      {productionScore.employeeScoring.map((score, index) => (
        <tr key={index}>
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

type DisplayChartProps = {
  employeesProduction?: IEmployeeProductionMonthlyAnalysisScore | null;
};

function DisplayCharts({ employeesProduction }: DisplayChartProps) {
  const chartSetting = {
    xAxis: [
      {
        label: "Pontuação",
      },
    ],
  };

  if (!employeesProduction || employeesProduction.employeeScoring.length < 1) {
    return (
      <div className={styles.notFound}>
        <h4>Dados para gráfico não encontrados</h4>
      </div>
    );
  }

  const barChartDataset = employeesProduction?.employeeScoring.map((score) => ({
    employeeName: score.employeeName,
    totalPoints: score.totalPoints,
    extraPoints: score.extraGains,
    lostPoints: score.lostPoints,
  }));

  const pieChartDataset = barChartDataset.map((d) => ({
    key: d.employeeName,
    label: d.employeeName,
    value: d.totalPoints,
  }));

  return (
    <div className={styles.chartsContainer}>
      <div className={styles.barChartContainer}>
        <Typography fontSize={16} fontWeight={"bold"}>
          Gráfico de Pontos
        </Typography>
        <BarChart
          layout="horizontal"
          dataset={barChartDataset}
          series={[
            { dataKey: "totalPoints", label: "Pontuação Total" },
            { dataKey: "extraPoints", label: "Pontos Extras" },
            { dataKey: "lostPoints", label: "Pontos Perdidos" },
          ]}
          yAxis={[
            {
              scaleType: "band",
              dataKey: "employeeName",
            },
          ]}
          {...chartSetting}
        />
      </div>
      <div className={styles.pieChartContainer}>
        <Typography fontSize={16} fontWeight={"bold"}>
          Total / Porcentagem
        </Typography>
        <PieChart
          series={[
            {
              arcLabel: (item) => `${calcPercentage(employeesProduction.monthlyFullPoints, item.value)}%`,
              arcLabelMinAngle: 35,
              arcLabelRadius: "60%",
              outerRadius: 100,
              innerRadius: 20,
              cornerRadius: 6,
              paddingAngle: 1,
              data: pieChartDataset,
            },
          ]}
          width={200}
          height={200}
        />
      </div>
    </div>
  );
}

function ScoreNotFound() {
  return (
    <div className={styles.notFound}>
      <h4>Pontuação dos funcionários não encontradas para o mês solicitado</h4>
    </div>
  );
}

function calcPercentage(total: number, value: number) {
  return ((100 * value) / total).toPrecision(4);
}
