import DataNotFound from "@/components/dataNotFound";

type TableListProps = {
  children: React.ReactNode;
  heads: string[];
  isListPopulated: boolean;
};

/**
 * Componente de lista em Tabela
 *
 * @param param0
 * @param {ReactNode} param0.children - `tr`s de `tbody`
 * @param {string[]} param0.heads - Heads da tabela
 * @param {bool} param0.isListPopulated - Boleano indicando se lista está populada
 * @constructor
 */
export const TableList = ({ children, heads, isListPopulated }: TableListProps) => {
  if (!isListPopulated) return <DataNotFound />;

  const headValues = heads.map((value) => <th key={value}>{value}</th>);

  return (
    <table style={{ borderRadius: 0 }} className={"listContainer"}>
      <thead className={"listHeader"}>
        <tr>{headValues}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
};
