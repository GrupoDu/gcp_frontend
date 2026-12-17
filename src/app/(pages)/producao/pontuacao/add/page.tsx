"use client";

import styles from "./page.module.scss";
import PageHeader from "@/components/ui/pageHeader";
import { FaRegIdBadge } from "react-icons/fa";
import TextInput from "@/components/ui/textInput";
import SelectInput from "@/components/ui/selectInput";
import { useEffect, useState } from "react";
import { ICreateEmployeeProduction, ICreateProductionStep } from "@/types/employeeProduction.interface";
import { api } from "@/services/api";
import { Employee } from "@/types/employee.interface";
import { toast } from "react-toastify";
import { SelectOption } from "@/types/selectOption.interface";
import { CiCircleInfo } from "react-icons/ci";
import { useLoading } from "@/hooks/useLoading";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DateInput } from "@/components/ui/dateInput";

const EMPLOYEE_PROD_INIT: ICreateEmployeeProduction = {
  responsibleEmployeeUuid: "",
  description: "",
  points: 0,
  deadline: "",
  steps: [],
};

export default function AddEmployeeProductionPage() {
  const [employees, setEmployees] = useState<SelectOption[]>([]);
  const [process, setProcess] = useState("");
  const [employeeProduction, setEmployeeProduction] = useState<ICreateEmployeeProduction>(EMPLOYEE_PROD_INIT);
  const router = useRouter();
  const { isLoading, setIsLoading } = useLoading();

  const handleAddProcess = () => {
    if (process.trim() === "") return;

    setEmployeeProduction((prev) => ({
      ...prev,
      steps: [...prev.steps, { name: process }],
    }));

    setProcess("");
  };

  const handleRemoveProcess = (processName: string) => {
    setEmployeeProduction((prev) => ({
      ...prev,
      steps: [...prev.steps.filter((s) => s.name !== processName)],
    }));
  };

  const createEmployeeProduction = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await registerEmployee(employeeProduction);
      toast.success(res);
      router.back();
    } catch (e) {
      setIsLoading(false);
      toast.error("Houve um erro ao criar produção.");
      console.error((e as Error).message);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        const data = await getEmployees();

        setEmployees(
          data.map((e) => ({
            label: e.name,
            value: e.uuid,
          })),
        );
      } catch (e) {
        toast.error("Não foi possível buscar os funcionários.");
        console.error((e as Error).message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={"pageContainer"}>
      <PageHeader HeaderIcon={FaRegIdBadge} headerTitle={"Adicionar Produção Individual"} />
      <main className={"mainContainer"}>
        <form onSubmit={(e) => createEmployeeProduction(e)} className={styles.employeeProductionForm}>
          <h3>Adicionar Produção</h3>
          <DateInput
            label="Data de Entrega"
            setValue={(date) =>
              setEmployeeProduction((prev) => ({
                ...prev,
                deadline: date,
              }))
            }
            value={employeeProduction.deadline}
            isFilter={false}
          />
          <div className={styles.topInputs}>
            <SelectInput
              options={employees}
              required={true}
              onChange={(e) => {
                setEmployeeProduction((prev) => ({
                  ...prev,
                  responsibleEmployeeUuid: e.target.value,
                }));
              }}
              defaultValue={"Selecione um Funcionário"}
              value={employeeProduction.responsibleEmployeeUuid}
              label={"Funcionário Responsável"}
            />
            <TextInput
              type={"text"}
              onChange={(e) => {
                setEmployeeProduction((prev) => ({
                  ...prev,
                  description: e.target.value,
                }));
              }}
              placeholder={"Materiais para Carro de Mão Chapa 20"}
              value={employeeProduction.description}
              label={"Descrição da Produção"}
            />
          </div>
          <div className={styles.middleInputs}>
            <TextInput
              type={"number"}
              required={true}
              onChange={(e) => {
                setEmployeeProduction((prev) => ({
                  ...prev,
                  points: Number(e.target.value),
                }));
              }}
              value={employeeProduction.points}
              label={"Pontuação"}
            />
          </div>
          <h4>Processos</h4>
          <div className={styles.processObs}>
            <CiCircleInfo />
            <span>Os processos devem ser adicionados por ordem de entrega.</span>
          </div>
          <div className={styles.bottomInput}>
            <TextInput
              type={"text"}
              onChange={(e) => {
                setProcess(e.target.value);
              }}
              value={process}
              label={"Nome do Processo"}
              placeholder={"Corte"}
            />
            <button type={"button"} onClick={(e) => handleAddProcess()}>
              + Adicionar Processo
            </button>
            <DisplaySteps steps={employeeProduction.steps} deleteFunc={handleRemoveProcess} />
          </div>
          <div className={styles.buttons}>
            <Link className={styles.backButton} href={"/producao/individual"}>
              <span>Voltar</span>
            </Link>
            <button disabled={isLoading} type={"submit"}>
              Registrar Produção
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function DisplaySteps({ steps, deleteFunc }: { steps: ICreateProductionStep[]; deleteFunc: (name: string) => void }) {
  if (steps.length < 1 || !steps) {
    return <span>Nenhum processo Adicionado</span>;
  }

  return (
    <ul className={styles.steps}>
      {steps.map((s, index) => (
        <li key={index}>
          <button type={"button"} onClick={() => deleteFunc(s.name)}>
            Remover
          </button>
          <span>{s.name}</span>
        </li>
      ))}
    </ul>
  );
}

async function getEmployees(): Promise<Employee[]> {
  const response = await api.get("employee");

  const data = response.data;
  return data.data;
}

async function registerEmployee(newEmployeeProduction: ICreateEmployeeProduction): Promise<string> {
  const response = await api.post("employeeProduction/create", {
    ...newEmployeeProduction,
    deadline: new Date(newEmployeeProduction.deadline),
  });

  const data = response.data;
  return data.message;
}
