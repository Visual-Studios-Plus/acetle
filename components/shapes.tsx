import type { SVGProps } from "react";

const A =
  "M31 104H39.2C39.2 100.6 40.9 98.8 43.4 98.8C45.9 98.8 46.9 100.4 46.9 102.4C46.9 105.4 44 106.8 39.5 107.2C33 107.8 29.7 110 29.7 114.2C29.7 118.4 32.8 121 37.5 121H61L60 119C54.5 117.5 51 113 51 106C51 101 52.5 97.5 55 95C53 92 49 91 44 91C36 91 31 96 31 104ZM41 113.8C41 112.2 42.5 111.9 44.5 111.7C46.5 111.5 47.8 111.2 49 110.7L50.5 113C48.5 115 46 116 43.7 116C42 116 41 115.2 41 113.8Z";
export const LOOP =
  "M69.8 95C67.5 92.4 64.6 91 61.2 91C53.3 91 47.7 97.5 47.7 106C47.7 114.5 53.4 121 61.5 121C67.8 121 71.2 117.3 73.4 111.6L76.1 104.5C78 99.3 80.5 96.7 84.7 96.7C88.8 96.7 91.4 99 91.9 103H79V108.8H97.8V106C97.8 97 93 91 84.9 91C77.8 91 73.8 94.8 71.4 101.2L69.3 106.8C67.6 111.2 65.4 113 61.5 113C57.3 113 54.7 110.1 54.7 106C54.7 101.8 57.4 98.9 61.3 98.9C63.5 98.9 65.3 99.5 66.8 100.8Z";
export const SMILE =
  "M76.8 115.6L80.5 112.8C82 115.2 84 116.2 86.9 116.2C89.8 116.2 91.7 115.2 93.3 112.6L97 114.7C95 118.8 91.6 121 86.9 121C82.4 121 79 119.2 76.8 115.6Z";
export const T = "M105.1 79H113.2V90L119.5 102.8H113.2V121H105.1V102.8H99.2L105.1 90Z";
const L = "M120.9 79H129.1V121H120.9Z";
const E =
  "M158.9 108.5H139C139.3 112.6 141.6 114.8 145.1 114.8C147.8 114.8 149.8 113.7 150.9 111.5L158.2 113C156.4 118.2 151.6 121 145.1 121C136.4 121 130.7 115 130.7 106C130.7 97 136.5 91 144.9 91C153.4 91 158.9 97 158.9 106ZM139.1 102.8H150.6C150.2 99.2 148.2 97.3 144.9 97.3C141.6 97.3 139.6 99.3 139.1 102.8Z";

export const logoTones = {
  default: ["#0042E2", "#FF5C05"],
  blue: ["#FFFFFF", "#FF5C05"],
  ink: ["#FFFFFF", "#FF5C05"],
  orange: ["#0B1020", "#FFFFFF"],
} as const;
export type Tone = keyof typeof logoTones;

type Svg = SVGProps<SVGSVGElement>;

/** Each letter carries data-letter so the footer can animate it. */
export function Logo({ tone = "default", ...props }: Svg & { tone?: Tone }) {
  const [main, loop] = logoTones[tone];
  return (
    <svg viewBox="29.7 79 140.7 42" role="img" aria-label="acetle" overflow="visible" {...props}>
      <path data-letter fill={main} fillRule="evenodd" d={A} />
      <g data-letter fill={loop}>
        <path d={LOOP} />
        <path d={SMILE} />
      </g>
      <path data-letter="arrow" fill={main} d={T} />
      <path data-letter fill={main} d={L} />
      <path data-letter fill={main} fillRule="evenodd" d={E} />
      <circle data-letter="dot" fill={main} cx="165.2" cy="115.9" r="5.2" />
    </svg>
  );
}

export function Loop(props: Svg) {
  return (
    <svg viewBox="47.7 91 50.1 30" fill="currentColor" aria-hidden="true" overflow="visible" {...props}>
      <path data-ribbon d={LOOP} />
      <path data-smile d={SMILE} />
    </svg>
  );
}

export function Arrow(props: Svg) {
  return (
    <svg viewBox="99.2 79 20.3 42" fill="currentColor" aria-hidden="true" overflow="visible" {...props}>
      <path d={T} />
    </svg>
  );
}

export function LineArrow(props: Svg) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M6 18 18 6M8 6h10v10" />
    </svg>
  );
}
