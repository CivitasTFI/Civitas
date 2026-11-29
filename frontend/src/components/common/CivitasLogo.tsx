import React from "react";

interface CivitasLogoProps {
  className?: string;
}

export const CivitasLogo: React.FC<CivitasLogoProps> = ({
  className = "h-9 w-9 shrink-0",
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="220 165 555 695"
      role="img"
      aria-label="Isotipo de Civitas"
      className={`${className} overflow-visible`}
    >
      <style>{`
        @keyframes civitasFlotarSup {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(14px, -12px); }
        }
        @keyframes civitasFlotarMedio {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-14px, 0); }
        }
        @keyframes civitasFlotarInfIzq {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-12px, 14px); }
        }
        @keyframes civitasFlotarInfDer {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(16px, 12px); }
        }

        .civitas-piece {
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .civitas-sup {
          animation: civitasFlotarSup 3.2s ease-in-out infinite;
        }
        .civitas-medio {
          animation: civitasFlotarMedio 3.2s ease-in-out 0.25s infinite;
        }
        .civitas-inf-izq {
          animation: civitasFlotarInfIzq 3.2s ease-in-out 0.5s infinite;
        }
        .civitas-inf-der {
          animation: civitasFlotarInfDer 3.2s ease-in-out 0.75s infinite;
        }

        .group:hover .civitas-piece {
          animation-play-state: paused;
        }
        .group:hover .civitas-sup {
          transform: translate(22px, -18px);
        }
        .group:hover .civitas-medio {
          transform: translate(-20px, 0);
        }
        .group:hover .civitas-inf-izq {
          transform: translate(-18px, 20px);
        }
        .group:hover .civitas-inf-der {
          transform: translate(24px, 18px);
        }
        @media (prefers-reduced-motion: reduce) {
          .civitas-piece,
          .group:hover .civitas-piece {
            animation: none;
            transition: none;
            transform: none;
          }
        }
      `}</style>

      {/* Bloque inferior izquierdo (contorno) */}
      <polygon
        id="bloque_inf_izquierdo"
        className="civitas-piece civitas-inf-izq"
        points="262.47 616.19 262.47 778.79 357.7 834.53 494.75 836.86 490.62 616.19 262.47 616.19"
        fill="none"
        stroke="currentColor"
        strokeMiterlimit={10}
        strokeWidth={18}
      />

      {/* Bloque inferior derecho (sólido) */}
      <path
        id="bloque_inf"
        className="civitas-piece civitas-inf-der"
        d="M517.98,613.87h175.4c30.12,0,54.58,24.45,54.58,54.58v116.14c0,30.13-24.46,54.59-54.58,54.59h-175.4V613.87H517.98Z"
        fill="currentColor"
      />

      {/* Bloque medio izquierdo (contorno) */}
      <polygon
        id="bloque_medio"
        className="civitas-piece civitas-medio"
        points="486.22 580.19 486.23 417.6 390.99 361.85 253.94 359.52 258.07 580.19 486.22 580.19"
        fill="none"
        stroke="currentColor"
        strokeMiterlimit={10}
        strokeWidth={18}
      />

      {/* Bloque superior (sólido) */}
      <path
        id="bloque_sup"
        className="civitas-piece civitas-sup"
        d="M248.95,187.59h434.75c30.13,0,54.59,24.46,54.59,54.59v37.7c0,30.13-24.46,54.59-54.59,54.59H248.95V187.59H248.95Z"
        fill="currentColor"
      />
    </svg>
  );
};

export default CivitasLogo;
