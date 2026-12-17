"use client";

import styles from "./page.module.scss";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import { api } from "@/services/api";
import { IEmployeeProduction, IProductionStep, IUpdateStep } from "@/types/employeeProduction.interface";
import { useParams, useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Link from "next/link";
import { SelectOption } from "@/types/selectOption.interface";
import { Employee } from "@/types/employee.interface";
import { useLoading } from "@/hooks/useLoading";
import { BarLoader } from "react-spinners";
import { dataFormater } from "@/utils/dataFormater";
import { FaChevronRight } from "react-icons/fa6";
import { LuCalendar, LuCalendarX2 } from "react-icons/lu";

async function getEmployeeProduction(employeeProductionUuid: string): Promise<IEmployeeProduction> {
  const response = await api.get(`employeeProduction/${employeeProductionUuid}`, {
    withCredentials: true,
  });
  const data = response.data;

  return data.data;
}

export default function EmployeeProductionPage() {
  const params = useParams<{ slug: string }>();
  const [employeeProduction, setEmployeeProduction] = useState<IEmployeeProduction | null>(null);
  const [employeesOptions, setEmployeesOptions] = useState<SelectOption[]>([]);
  const [refetch, setRefetch] = useState(0);
  const router = useRouter();
  const { setIsLoading } = useLoading();

  const markProductionAsDone = async () => {
    setIsLoading(true);

    try {
      await api.patch(`employeeProduction/update/done/${params.slug}`);
      toast.success("Produção marcada como concluída.");
      router.push("/producao/individual");
    } catch (e) {
      toast.error("Houve um erro ao marcar a produção como concluída.");
      console.error((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);

    const fetchData = async () => {
      try {
        const production = await getEmployeeProduction(params.slug);
        const employees = await getEmployees();

        setEmployeeProduction(production);
        setEmployeesOptions(employees.map((e) => ({ label: e.name, value: e.uuid })));
      } catch (e) {
        toast.error("Erro eu buscar informações da produção.");
        console.error((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [refetch]);

  return (
    <div className={"pageContainer"}>
      <PageHeader HeaderIcon={FaRegIdBadge} headerTitle={"Produção Individual"} />
      <main className={"mainContainer"}>
        <div className={styles.employeeProductionContainer}>
          <ProductionStatus status={employeeProduction?.status ?? "status"} />
          <div className={styles.title}>
            <h2>Detalhes da Produção</h2>
            <div className={styles.separator} />
            <div className={styles.deadline}>
              <span>
                <LuCalendar />
                {dataFormater(employeeProduction?.createdAt)}
              </span>
              <FaChevronRight />
              <span className={`${employeeProduction?.isOverdue && styles.isOverdue}`}>
                <LuCalendarX2 />
                {dataFormater(employeeProduction?.deadline)}
              </span>
            </div>
          </div>
          <div className={styles.subtitle}>
            <span className={styles.description}>{employeeProduction?.description ?? "Descrição não informada"}</span>
            {" — "}
            <span>
              <strong>{employeeProduction?.points ?? 0} Pontos</strong>
            </span>
          </div>
          <div className={styles.employeeInfo}>
            <div className={styles.employeesBox}>
              <span className={styles.label}>Funcionário Responsável</span>
              <span>
                {employeeProduction?.responsibleEmployee
                  ? employeeProduction?.responsibleEmployee.name
                  : "Dados não encontrados"}
              </span>
            </div>
            <div className={styles.employeesBox}>
              <span className={styles.label}>Finalizado por</span>
              <span>{employeeProduction?.completedByEmployee?.name ?? "Ainda em produção"}</span>
            </div>
          </div>
          <hr />
          <div className={styles.steps}>
            {employeeProduction?.productionSteps.map((s) => (
              <DisplayProcess
                key={s.name}
                employeesOptions={employeesOptions}
                productionStep={s}
                setRefetch={setRefetch}
              />
            ))}
          </div>
          <hr />
          <div className={styles.buttons}>
            <Link className={styles.backButton} href={"/producao/individual"}>
              <span>Voltar</span>
            </Link>
            {employeeProduction?.productionSteps.every((s) => s.isDone) &&
              employeeProduction.status !== "Finalizado" && (
                <button className={styles.markAsDoneButton} type={"button"} onClick={() => markProductionAsDone()}>
                  Marcar como concluído
                </button>
              )}
          </div>
        </div>
      </main>
    </div>
  );
}

function ProductionStatus({ status }: { status?: string | null }) {
  const { isLoading } = useLoading();

  if (isLoading) {
    return (
      <div className={styles.statusContainer}>
        <BarLoader />
      </div>
    );
  }

  if (!status && !isLoading) {
    return (
      <div className={styles.statusContainer}>
        <span>Inválido</span>
      </div>
    );
  }

  return (
    <div className={`${styles.statusContainer} ${styles[`status_${status}`]}`}>
      <span>
        <strong>{status}</strong>
      </span>
    </div>
  );
}

type DisplayProcessProps = {
  productionStep?: IProductionStep | null;
  employeesOptions: SelectOption[];
  setRefetch: Dispatch<SetStateAction<number>>;
};

function DisplayProcess({ productionStep, employeesOptions, setRefetch }: DisplayProcessProps) {
  const params = useParams<{ slug: string }>();
  const [currentStep, setCurrentStep] = useState<IUpdateStep>({
    stepName: "",
    employeeUuid: "",
  });
  const canSendUpdate = currentStep.stepName.trim() !== "" && currentStep.employeeUuid.trim() !== "";
  const { setIsLoading } = useLoading();

  const handleUpdateStep = async () => {
    if (!canSendUpdate) {
      toast.error("Certifique-se de que o processo foi marcado e o funcionário foi selecionado.");
      return;
    }

    setIsLoading(true);

    try {
      await updateStep(currentStep, params.slug);
      toast.success("Processo da produção atualizado com sucesso!");
      setRefetch((prev) => prev + 1);
    } catch (e) {
      toast.error("Houve um erro ao atualizar produção.");
      console.error((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!productionStep) return <h4>Processo não encontrado</h4>;

  if (productionStep.isDone) {
    return (
      <span style={{ textDecoration: "line-through" }}>
        {productionStep.name} — <i>{formatCompletionDate(productionStep.completionDate)}</i>
      </span>
    );
  }

  return (
    <div className={styles.displayProcess}>
      <label className={styles.checkbox}>
        <input
          onChange={(e) =>
            setCurrentStep((prevState) => {
              if (e.target.checked) return { ...prevState, stepName: e.target.value };

              return { ...prevState, stepName: "" };
            })
          }
          value={productionStep.name}
          type="checkbox"
          disabled={productionStep.isDone}
        />
        <span>{productionStep.name}</span>
      </label>
      <select
        className={styles.employeeSelect}
        onChange={(e) =>
          setCurrentStep((prevState) => ({
            ...prevState,
            employeeUuid: e.target.value,
          }))
        }
        defaultValue={""}
        value={currentStep.employeeUuid}
      >
        <option value="">Finalizado por...</option>
        {employeesOptions.map((e) => (
          <option key={e.value} value={e.value}>
            {e.label}
          </option>
        ))}
      </select>
      <button
        type={"button"}
        disabled={!canSendUpdate}
        onClick={() => handleUpdateStep()}
        className={`${styles.updateButton}`}
      >
        Enviar Atualização
      </button>
    </div>
  );
}

function formatCompletionDate(date: string) {
  return new Date(date).toLocaleString();
}

async function getEmployees(): Promise<Employee[]> {
  const response = await api.get("employee");

  const data = response.data;
  return data.data;
}

async function updateStep(updatedStep: IUpdateStep, productionUuid: string) {
  const response = await api.patch(`employeeProduction/update/step/${productionUuid}`, {
    stepName: updatedStep.stepName,
    employeeUuid: updatedStep.employeeUuid,
  });

  return response.data;
}
