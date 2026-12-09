/**
 * Labelled stand-in for routes scheduled in later phases. Keeps every
 * navigation destination reachable during Phase 01 without inventing content.
 */
import { Placeholder } from "@/components/placeholder/Placeholder";
import styles from "./PageStub.module.css";

type Props = {
  title: string;
  route: string;
  phase: string;
  scope: string;
};

export function PageStub({ title, route, phase, scope }: Props) {
  return (
    <div className={styles.stub}>
      <p className="t-annotation">
        {route} · Scheduled for Phase {phase}
      </p>
      <h1 className={`${styles.title} t-display`}>{title}</h1>
      <p className={styles.scope}>{scope}</p>
      <Placeholder subject={title} reason={`Not yet built · Phase ${phase}`} ratio="16 / 7" className={styles.block} />
    </div>
  );
}
