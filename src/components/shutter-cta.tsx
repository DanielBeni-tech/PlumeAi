import type { CSSProperties } from "react";
import Link from "next/link";
import styles from "./shutter-cta.module.css";

const shutterIndices = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export function ShutterCta() {
  return (
    <Link href="/inscription" className={styles.cta} aria-label="Prendre ma première photo">
      <span className={styles.visual} aria-hidden="true">
        <span className={styles.aperture}>
          <span className={styles.shutterArea}>
            {shutterIndices.map((index) => (
              <span
                key={index}
                className={styles.shutterInstance}
                style={{ "--shutter-index": index } as CSSProperties}
              >
                <span className={styles.shutter} />
              </span>
            ))}
          </span>
        </span>
        <span className={styles.lens} />
        <span className={styles.label}>PHOTO</span>
        <span className={styles.ring} />
      </span>
      <span className={styles.copy}>
        <span className={styles.copyTitle}>Prendre ma première photo</span>
        <span className={styles.copyHint}>Un compte gratuit, puis votre première feuille.</span>
      </span>
    </Link>
  );
}
