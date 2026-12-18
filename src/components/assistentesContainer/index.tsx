"use client";

import { useSearchParams } from "next/navigation";
import { useFetch } from "@/hooks/useFetch";
import { AssistantsActivities } from "@/types/assistantsActivities.interface";
import { dateFormater } from "@/utils/dateFormater";
import { Pagination } from "@/components/pagination";
import { TableList } from "@/components/lists/tableList";
import { hasFilters } from "@/utils/hasFilters";

/**
 * Componente container para exibição e controle da listagem de atividades dos assistentes.
 */
const AssistantContainer = () => {
  const searchParams = useSearchParams();
  const endpointRoute = hasFilters(searchParams) ? "filter" : `offset?${searchParams.toString()}`;
  const endpoint = `assistantActivity/${endpointRoute}`;
  const { data: activities, maxPages } = useFetch<AssistantsActivities[]>(endpoint);
  const headValues = ["Assistente", "Atividade", "Qtd.", "Data"];
  const isListPopulated = !!activities && activities?.length > 0;

  const displayList = activities?.map((activity, index) => (
    <tr key={activity.uuid || index}>
      <td>{activity.employee.name}</td>
      <td>{activity.type}</td>
      <td>{activity.producedQuantity}</td>
      <td>{dateFormater(activity.registeredAt)}</td>
    </tr>
  ));

  return (
    <div className={"tableWrapper"}>
      <TableList heads={headValues} isListPopulated={isListPopulated}>
        {displayList}
      </TableList>
      <Pagination maxPage={maxPages} />
    </div>
  );
};

export default AssistantContainer;
