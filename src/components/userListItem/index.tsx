import React from "react";
import styles from "./styles.module.scss";
import DeleteButton from "../deleteButton";
import EditButton from "../editButton";
import { usePathname } from "next/navigation";
import { useModal } from "@/hooks/useModal";
import { FaChartLine } from "react-icons/fa";
import Link from "next/link";

type ListItemData = {
  uuid: string;
  name: string;
  role: string;
  email?: string;
};

type ListItemProps = {
  data: ListItemData;
  refetch: () => void;
  deleteButtonEndpoint: string;
};

const ListItem = ({ data }: ListItemProps) => {
  const { setShowModal } = useModal();
  const pathname = usePathname();
  const isEmployeePage = pathname.includes("funcionarios");
  const { role, name, email, uuid } = data;

  return (
    <tr>
      <td>{name}</td>
      {email && <td>{email}</td>}
      <td>{role}</td>
      <td>
        <div className={styles.buttons}>
          <EditButton href={`${pathname}/edit/${uuid}`} />
          {isEmployeePage && (
            <Link className={styles.analysisButtonContainer} href={`analises/${uuid}?role=${role}`}>
              <FaChartLine className={styles.chartIcon} />
              <span>Análises</span>
            </Link>
          )}
          <DeleteButton deleteAction={() => setShowModal(true)} />
        </div>
      </td>
    </tr>
  );
};

export default ListItem;
