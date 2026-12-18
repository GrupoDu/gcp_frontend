import { Employee } from "@/types/employee.interface";

export interface IEmployeeProduction {
  uuid: string;
  responsibleEmployeeUuid: string;
  productionSteps: IProductionStep[];
  isOverdue: boolean;
  createdAt: string;
  completedAt: string;
  deadline: string;
  points: number;
  status: string;
  responsibleEmployee: Employee;
  completedByEmployee?: Employee | null;
  description?: string | null;
  completedByEmployeeUuid?: string | null;
}

export interface IEmployeeProductionFilters {
  employeeRole?: string | null;
  employeeUuid?: string | null;
  status?: string | null;
}

export interface IFormatedEmployeeProduction {
  uuid: string;
  responsibleEmployeeName: string;
  completedEmployeeName: string;
  isOverdue: boolean;
  status: string;
  pendingSteps: number;
  points: number;
}

export interface IEmployeeProductionAnnualAnalysisScore {
  month: number;
  employeesProductions: IIndividualMonthlyEmployeeProduction[];
}

export interface IIndividualMonthlyEmployeeProduction {
  employeeName: string;
  totalPoints: number;
}

export interface IEmployeeProductionMonthlyAnalysisScore {
  monthlyFullPoints: number;
  completedProduction: number;
  employeeScoring: IEmployeeProductionScore[];
}

export interface IEmployeeProductionScore {
  employeeName: string;
  totalPoints: number;
  extraGains: number;
  lostPoints: number;
  responsibleProductionQuantity: number;
  totalCompletedProduction: number;
}

export interface ICreateEmployeeProduction {
  responsibleEmployeeUuid: string;
  points: number;
  deadline: string;
  description: string;
  steps: ICreateProductionStep[];
}

export interface ICreateProductionStep {
  name: string;
}

export interface IUpdateStep {
  stepName: string;
  employeeUuid: string;
}

export interface IProductionStep {
  name: string;
  completionDate: string;
  isDone: boolean;
  completedByEmployee: string;
}
