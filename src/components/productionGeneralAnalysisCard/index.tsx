import styles from "./styles.module.scss";
import Link from "next/link";
import { useLoading } from "@/hooks/useLoading";
import { BarLoader } from "react-spinners";

type ProductionGeneralAnalysisCardProp = {
  title: string;
  value: string;
  titleLink?: string | null;
};

export const ProductionGeneralAnalysisCard = ({ title, value, titleLink }: ProductionGeneralAnalysisCardProp) => {
  const { isLoading } = useLoading();

  if (isLoading) {
    return (
      <div className={styles.cardContainer}>
        <TitleContainer title={title} titleLink={titleLink} />
        <span className={styles.text}>
          <BarLoader />
        </span>
      </div>
    );
  }

  return (
    <div className={styles.cardContainer}>
      <TitleContainer title={title} titleLink={titleLink} />
      <span className={styles.text}>{value}</span>
    </div>
  );
};

function TitleContainer({ titleLink, title }: { titleLink?: string | null; title: string }) {
  if (!!titleLink) {
    return (
      <Link href={titleLink} className={styles.titleContainer}>
        <h5>{title}</h5>
      </Link>
    );
  }

  return (
    <div className={styles.titleContainer}>
      <h5>{title}</h5>
    </div>
  );
}
