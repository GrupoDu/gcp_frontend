import { IconType } from "react-icons";
import styles from "./styles.module.scss";
import Link from "next/link";
import React from "react";
import { useLoading } from "@/hooks/useLoading";

type LinkButtonProps = {
  Icon?: IconType;
  children: React.ReactNode;
  href: string;
  color: "black" | "white";
  useFullWidth?: boolean;
  textAlign?: "center" | "flex-start";
  style?: React.CSSProperties;
};

/**
 * Botão de Link
 *
 * @param param0
 * @param {string} param0.href - url
 * @param {ReactNode} param0.children
 * @param {IconType} param0.Icon - Icone para o botão
 * @param {"black" | "white"} param0.color - Cores
 * @param {bool} param0.useFullWidth - Boleano para especificar se o botão ocupa 100% do espaço
 * @param {"center" | "flex-start"} param0.textAlign - Opção de alinhamento
 * @param {CSSProperties} param0.style - Estilos customizados
 * @constructor
 */
const LinkButton = ({ href, children, Icon, color, useFullWidth, textAlign, style }: LinkButtonProps) => {
  const { setIsLoading } = useLoading();

  return (
    <Link
      href={href}
      onClick={() => setIsLoading(true)}
      style={{
        ...style,
        backgroundColor: color,
        color: color === "black" ? "white" : "black",
        border: color === "black" ? "none" : "1px solid #D4D4D4",
        flex: useFullWidth ? 1 : 0,
        width: useFullWidth ? "100%" : "fit-content",
        justifyContent: textAlign ? textAlign : "flex-start",
      }}
      className={styles.linkButtonContainer}
    >
      {Icon && <Icon />} {children}
    </Link>
  );
};

export default LinkButton;
