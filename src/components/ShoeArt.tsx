"use client";

import { memo, useId, type ReactNode } from "react";
import type { ColorKey, Material, ShoeStyle } from "@/lib/types";

/**
 * Procedural vector footwear artwork — never breaks offline.
 * Each style is a hand-tuned side profile; color + material drive shading.
 */

interface Palette {
  base: string;
  shade: string;
  light: string;
  line: string;
}

const PALETTES: Record<ColorKey, Palette> = {
  black: { base: "#2a2724", shade: "#141210", light: "#57514b", line: "#0b0a09" },
  white: { base: "#f6f4ee", shade: "#dcd7cc", light: "#ffffff", line: "#bdb6a8" },
  brown: { base: "#8a5432", shade: "#5c341c", light: "#b27a52", line: "#3e2211" },
  blue: { base: "#2f548f", shade: "#1c355e", light: "#5b80bb", line: "#13254a" },
  cream: { base: "#efe1c2", shade: "#d6c39b", light: "#fbf3df", line: "#b39e72" },
  red: { base: "#b8322b", shade: "#7d1b16", light: "#dc5b50", line: "#5c110d" },
  gray: { base: "#8f9296", shade: "#62656a", light: "#b9bcc0", line: "#45484c" },
  beige: { base: "#d6b993", shade: "#b0916a", light: "#ecd6b6", line: "#8a6c47" },
  green: { base: "#41704f", shade: "#284a33", light: "#6c9a78", line: "#1b3324" },
  pink: { base: "#e9a8b6", shade: "#c97b8c", light: "#f7cdd6", line: "#a85b6c" },
};


interface Props {
  style: ShoeStyle;
  color: ColorKey;
  material: Material;
  winter?: boolean;
  className?: string;
  /** Show background plate (false for tiny thumbnails on custom backgrounds) */
  plate?: boolean;
  mirror?: boolean;
}

function ShoeArtInner({ style, color, material, winter, className, plate = true, mirror }: Props) {
  const uid = useId().replace(/[:«»]/g, "");
  const p = PALETTES[color];
  // Neutral studio backdrop, shared by every product for a calm storefront look
  const [bg1, bg2] = ["#f2efe9", "#e9e4dc"];
  const fill = `url(#u-${uid})`;
  const texture =
    material === "suede" ? `url(#suede-${uid})` : material === "textile" ? `url(#mesh-${uid})` : "none";
  const glossy = material === "synthetic";
  const rubberWhite = "#f8f7f3";

  const S = { stroke: p.line, strokeWidth: 1.6, strokeLinejoin: "round" as const };

  // Shared overlays
  const tex = (d: string) => (texture !== "none" ? <path d={d} fill={texture} opacity={0.55} /> : null);
  const gloss = (d: string) =>
    glossy ? <path d={d} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={5} strokeLinecap="round" /> : (
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={9} strokeLinecap="round" />
    );

  let body: ReactNode;

  switch (style) {
    case "sneaker":
    case "runner":
    case "velcro": {
      const runner = style === "runner";
      const velcro = style === "velcro";
      const upper = runner
        ? "M48,196 C40,176 56,160 100,154 L158,146 C186,140 200,118 218,100 C232,88 252,84 272,86 L310,92 C326,96 336,108 340,124 L352,166 C354,180 354,190 352,196 Z"
        : velcro
          ? "M50,198 C40,174 58,150 106,144 L160,138 C182,132 196,112 214,98 C228,88 248,84 268,86 L304,90 C322,94 334,106 340,124 L350,166 C352,180 352,190 350,198 Z"
          : "M46,198 C40,178 52,160 96,152 L150,144 C176,140 192,122 208,104 C220,92 236,86 256,86 L300,88 C318,90 330,100 336,118 L348,160 C352,178 352,190 350,198 Z";
      body = (
        <g>
          {/* sole */}
          {runner ? (
            <>
              <path d="M34,194 L356,190 C362,204 360,220 348,228 L66,230 C44,230 30,214 34,194 Z" fill={rubberWhite} {...S} strokeWidth={1.2} stroke="#cfcabf" />
              <path d="M70,214 C140,206 220,212 300,200 C320,198 340,200 352,206" fill="none" stroke={p.light} strokeWidth={3} opacity={0.7} />
              <path d="M44,224 L350,222 C348,227 346,229 342,230 L64,232 C54,232 48,229 44,224 Z" fill={p.shade} />
            </>
          ) : (
            <>
              <path d="M36,194 L354,194 C358,206 356,220 346,226 L60,226 C44,226 34,214 36,194 Z" fill={rubberWhite} stroke="#cfcabf" strokeWidth={1.2} />
              <path d="M40,218 L352,218 C350,224 347,227 342,228 L60,228 C50,228 43,224 40,218 Z" fill={color === "white" || color === "cream" ? "#c9a77a" : "#e2ddd2"} />
              <path d="M60,206 L340,206" stroke="#d8d3c7" strokeDasharray="3 5" />
            </>
          )}
          {/* upper */}
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          {/* toe cap */}
          <path d="M46,198 C40,180 52,164 92,156 C104,170 110,186 110,198 Z" fill={p.shade} opacity={0.35} />
          {/* heel counter */}
          <path d="M318,100 C336,112 348,150 350,198 L316,198 C322,160 322,124 318,100 Z" fill={p.shade} opacity={0.45} />
          {runner && <path d="M326,94 L338,74 L346,78 L336,100 Z" fill={p.shade} {...S} strokeWidth={1} />}
          {/* collar & tongue */}
          <path d="M252,92 C272,84 300,86 322,100 C304,106 276,104 252,92 Z" fill="#1d1a17" opacity={0.85} />
          <path d="M206,106 C212,82 232,70 250,72 C256,80 254,90 246,98 Z" fill={p.light} {...S} strokeWidth={1.2} />
          {/* side swoosh-free accent stripe */}
          <path
            d={runner ? "M130,180 C190,166 250,138 322,118" : "M140,182 C196,170 246,148 304,128"}
            fill="none"
            stroke={color === "white" || color === "cream" ? "#2f548f" : p.light}
            strokeWidth={runner ? 7 : 6}
            strokeLinecap="round"
            opacity={0.85}
          />
          {velcro ? (
            <>
              {[0, 1].map((i) => (
                <g key={i} transform={`translate(${i * 34},${-i * 18})`}>
                  <path d="M170,140 L214,116 L226,136 L182,160 Z" fill={p.shade} {...S} strokeWidth={1.2} />
                  <path d="M178,144 L214,124" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="2 3" />
                </g>
              ))}
            </>
          ) : (
            <>
              <path d="M170,140 C192,124 214,108 240,94" fill="none" stroke={p.shade} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  d={`M${174 + i * 15},${148 - i * 11} l14,-14`}
                  stroke={color === "white" || color === "cream" ? "#efeee8" : "#f1ede4"}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  opacity={0.95}
                />
              ))}
            </>
          )}
          {gloss(runner ? "M90,166 C140,156 190,150 214,118" : "M86,164 C140,154 180,150 206,120")}
        </g>
      );
      break;
    }

    case "chelsea":
    case "winter": {
      const isWinter = style === "winter";
      const upper = isWinter
        ? "M48,202 C42,180 58,164 104,158 L178,150 C198,148 208,136 210,116 L212,50 L334,50 L338,160 C340,182 340,194 338,202 Z"
        : "M48,202 C42,182 56,166 100,160 L178,152 C200,150 212,140 216,118 L220,40 C220,32 226,28 234,28 L312,28 C320,28 326,34 326,42 L332,160 C334,180 334,194 332,202 Z";
      body = (
        <g>
          {isWinter ? (
            <>
              <path d="M36,196 L346,196 L348,226 L50,228 C38,228 34,214 36,196 Z" fill="#2b2825" />
              {Array.from({ length: 12 }).map((_, i) => (
                <rect key={i} x={52 + i * 24} y={222} width={12} height={8} rx={2} fill="#2b2825" />
              ))}
              <path d="M40,200 L344,200" stroke="#4a4540" strokeWidth={2} />
            </>
          ) : (
            <>
              <path d="M42,198 L336,198 L336,212 L62,214 C50,214 42,208 42,198 Z" fill="#3a2a1e" />
              <path d="M280,198 L336,198 L338,228 L286,228 Z" fill="#2c2018" />
              <path d="M286,222 L338,222" stroke="#4a3626" strokeWidth={2} />
            </>
          )}
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          {/* heel counter */}
          <path
            d={isWinter ? "M312,60 C330,90 338,150 338,202 L304,202 C310,150 312,100 312,60 Z" : "M306,40 C322,80 332,150 332,202 L300,202 C306,150 306,90 306,40 Z"}
            fill={p.shade}
            opacity={0.4}
          />
          {isWinter ? (
            <>
              {/* laces */}
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${214 - i * 2},${70 + i * 20} l30,-2`} stroke={p.light} strokeWidth={4} strokeLinecap="round" />
              ))}
              <path d="M212,66 L214,150" stroke={p.shade} strokeWidth={6} opacity={0.5} />
              {/* fur cuff */}
              {winter !== false && (
                <path
                  d="M204,56 C200,40 214,30 226,34 C232,22 250,22 258,32 C266,20 286,22 292,32 C302,22 322,26 326,38 C340,36 346,52 338,60 C342,70 330,76 322,70 C312,80 296,76 290,68 C280,78 262,76 256,68 C246,78 228,76 224,66 C212,72 200,66 204,56 Z"
                  fill="#f4ede2"
                  stroke="#d9cdbb"
                  strokeWidth={1.4}
                />
              )}
              <path d="M60,176 C90,166 130,166 160,170" fill="none" stroke={p.shade} strokeWidth={2} strokeDasharray="4 4" opacity={0.6} />
            </>
          ) : (
            <>
              {/* elastic gusset */}
              <path d="M236,44 L284,44 L278,150 Q260,160 242,150 Z" fill={p.shade} opacity={0.75} {...S} strokeWidth={1} />
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={i} d={`M${242 + i * 5.2},48 L${246 + i * 3.4},148`} stroke="#000" strokeOpacity={0.25} strokeWidth={1} />
              ))}
              {/* pull tab */}
              <path d="M314,30 L324,6 C326,2 334,4 334,8 L328,34 Z" fill={p.shade} {...S} strokeWidth={1.1} />
              <path d="M80,172 C120,162 170,160 206,156" fill="none" stroke={p.light} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="4 4" />
            </>
          )}
          {gloss(isWinter ? "M84,170 C130,160 170,160 196,140" : "M82,168 C126,160 176,158 206,130")}
        </g>
      );
      break;
    }

    case "loafer":
    case "oxford": {
      const ox = style === "oxford";
      const upper = ox
        ? "M46,204 C40,186 56,170 104,164 L168,156 C194,150 212,130 232,120 L300,112 C324,112 336,134 340,204 Z"
        : "M46,204 C40,186 56,172 104,166 L196,160 C226,158 252,150 276,142 L320,140 C334,142 340,160 340,204 Z";
      body = (
        <g>
          <path d="M40,200 L340,200 L340,212 L60,214 C48,214 40,208 40,200 Z" fill="#3a2a1e" />
          <path d="M284,200 L340,200 L342,226 L290,226 Z" fill="#2a1e16" />
          <path d="M290,220 L342,220" stroke="#4a3626" strokeWidth={2} />
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          <path
            d={ox ? "M318,118 C334,140 340,170 340,204 L310,204 C314,170 316,140 318,118 Z" : "M314,142 C330,150 338,176 340,204 L310,204 C312,180 314,160 314,142 Z"}
            fill={p.shade}
            opacity={0.4}
          />
          {ox ? (
            <>
              <path d="M244,122 C268,112 300,110 324,122 C304,128 270,128 244,122 Z" fill="#1d1a17" opacity={0.85} />
              <path d="M104,164 C116,176 120,190 118,204" fill="none" stroke={p.line} strokeWidth={1.6} />
              <path d="M110,166 C122,178 126,190 124,204" fill="none" stroke={p.light} strokeOpacity={0.5} strokeDasharray="3 3" />
              <path d="M172,156 C194,150 212,134 234,122 L250,150 C230,160 200,170 178,174 Z" fill={p.shade} opacity={0.35} />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${190 + i * 13},${146 - i * 7} l10,12`} stroke={color === "black" ? "#4b4540" : "#2a1e16"} strokeWidth={2.4} strokeLinecap="round" />
              ))}
              {/* brogue dots */}
              {Array.from({ length: 9 }).map((_, i) => (
                <circle key={i} cx={128 + i * 18} cy={188 - i * 1.5} r={1.3} fill={p.shade} />
              ))}
            </>
          ) : (
            <>
              <path d="M226,156 C250,146 290,140 322,142 C318,150 300,154 268,158 C254,159 238,159 226,156 Z" fill="#1d1a17" opacity={0.85} />
              <path d="M70,182 C100,164 160,162 212,162" fill="none" stroke={p.light} strokeOpacity={0.6} strokeWidth={1.4} strokeDasharray="3 3" />
              <path d="M148,170 C180,162 212,160 236,162 L236,178 C212,176 182,178 152,186 Z" fill={p.shade} {...S} strokeWidth={1.2} />
              <path d="M184,170 C192,166 202,166 208,168 L206,174 C200,172 192,172 186,175 Z" fill="#1d1a17" opacity={0.7} />
            </>
          )}
          {gloss("M80,180 C120,170 160,168 190,166")}
        </g>
      );
      break;
    }

    case "ballet": {
      const upper = "M50,206 C44,192 58,180 104,176 L300,170 C330,170 340,186 338,206 Z";
      body = (
        <g>
          <path d="M44,202 L340,202 L340,212 L64,214 C52,214 44,210 44,202 Z" fill="#6b5240" />
          <path d="M300,204 L340,204 L340,220 L304,220 Z" fill="#4e3a2c" />
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          <path d="M146,178 C200,168 280,166 330,176 C300,184 200,188 146,178 Z" fill="#3a2f28" opacity={0.75} />
          {/* bow */}
          <g transform="translate(128,180)">
            <path d="M0,0 C-14,-12 -22,-4 -16,4 C-10,10 -4,4 0,0 Z" fill={p.shade} {...S} strokeWidth={1} />
            <path d="M0,0 C14,-12 22,-4 16,4 C10,10 4,4 0,0 Z" fill={p.shade} {...S} strokeWidth={1} />
            <circle r={3.4} fill={p.light} stroke={p.line} strokeWidth={1} />
          </g>
          <path d="M60,196 C120,188 220,186 320,190" fill="none" stroke={p.light} strokeOpacity={0.4} strokeDasharray="3 4" />
          {gloss("M70,194 C100,186 120,184 150,184")}
        </g>
      );
      break;
    }

    case "pump": {
      const upper =
        "M44,214 C38,198 54,186 96,182 C140,178 170,176 196,168 C230,156 260,130 292,120 L326,116 C336,116 340,126 336,138 L322,162 C292,174 244,190 204,202 C154,214 104,218 44,214 Z";
      body = (
        <g>
          <path d="M40,212 C100,220 160,214 206,202 L212,210 C162,224 100,230 46,222 Z" fill="#2a2420" />
          <path d="M298,154 L322,148 L316,232 L306,232 Z" fill={p.shade} {...S} strokeWidth={1.2} />
          <rect x={302} y={228} width={16} height={5} rx={1.5} fill="#1a1715" />
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          <path d="M196,168 C232,154 262,130 292,120 L326,116" fill="none" stroke="#1d1a17" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
          <path d="M300,124 C318,128 326,140 322,160" fill="none" stroke={p.shade} strokeWidth={8} opacity={0.45} />
          {gloss("M70,196 C120,188 170,184 210,174")}
        </g>
      );
      break;
    }

    case "ankle": {
      const upper =
        "M46,214 C40,198 56,186 100,182 C150,178 190,168 214,150 L222,70 C222,62 228,58 236,58 L312,58 C320,58 326,64 326,72 L330,188 C300,196 250,204 200,210 C150,216 100,220 46,214 Z";
      body = (
        <g>
          <path d="M42,212 C100,218 180,210 290,190 L292,198 C180,220 100,228 46,222 Z" fill="#2a2420" />
          <path d="M290,186 L330,186 L334,232 L296,232 Z" fill="#2a2420" />
          <path d="M296,226 L334,226" stroke="#4a403a" strokeWidth={2} />
          <path d={upper} fill={fill} {...S} />
          {tex(upper)}
          <path d="M300,64 C318,100 326,150 330,188 L300,190 C302,150 302,100 300,64 Z" fill={p.shade} opacity={0.4} />
          {/* side zip */}
          <path d="M270,64 L268,170" stroke="#c9b27a" strokeWidth={2.4} />
          <path d="M270,64 L268,170" stroke="#7a6640" strokeWidth={1} strokeDasharray="1.5 2" />
          <rect x={264} y={70} width={10} height={14} rx={2} fill="#c9b27a" stroke="#7a6640" strokeWidth={1} />
          {gloss("M74,198 C120,190 170,184 200,172")}
        </g>
      );
      break;
    }

    case "sandal": {
      body = (
        <g>
          <path d="M42,204 C38,192 50,184 80,184 L330,182 C346,182 352,194 348,208 L342,224 L62,224 C50,224 44,216 42,204 Z" fill="#c8a578" stroke="#a5835a" strokeWidth={1.4} />
          <path d="M46,212 L346,210" stroke="#a5835a" strokeWidth={1} />
          <path d="M50,220 L342,220 L340,228 L64,230 C56,230 52,226 50,220 Z" fill="#3a2f28" />
          <path d="M54,190 L338,186" stroke="#e7d2b2" strokeWidth={4} opacity={0.7} />
          {[
            "M66,188 C72,156 128,146 162,186",
            "M176,186 C190,146 242,140 262,186",
            "M276,186 C272,148 296,120 330,122 C342,138 340,168 336,186",
          ].map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke={p.line} strokeWidth={17} strokeLinecap="round" />
              <path d={d} fill="none" stroke={fill} strokeWidth={14} strokeLinecap="round" />
              <path d={d} fill="none" stroke="#fff" strokeOpacity={glossy ? 0.35 : 0.15} strokeWidth={3} strokeLinecap="round" />
            </g>
          ))}
          <path d="M286,150 C300,144 320,140 336,142" fill="none" stroke={p.line} strokeWidth={13} strokeLinecap="round" />
          <path d="M286,150 C300,144 320,140 336,142" fill="none" stroke={fill} strokeWidth={10} strokeLinecap="round" />
          <rect x={292} y={140} width={14} height={16} rx={3} fill="none" stroke="#c9a54a" strokeWidth={3} />
        </g>
      );
      break;
    }

    case "espadrille": {
      const upper = "M46,202 C40,182 56,166 104,160 L210,150 C250,146 290,138 320,140 C338,142 346,170 346,202 Z";
      body = (
        <g>
          <path d="M40,198 L352,198 L350,228 L48,228 C40,220 38,208 40,198 Z" fill="#d3b07e" stroke="#b08d5c" strokeWidth={1.2} />
          {Array.from({ length: 5 }).map((_, i) => (
            <path key={i} d={`M42,${203 + i * 5} L350,${203 + i * 5}`} stroke="#b08d5c" strokeWidth={1} strokeDasharray="6 3" opacity={0.8} />
          ))}
          <path d="M46,226 L350,226 L350,230 L50,230 Z" fill="#3a2f28" />
          <path d={upper} fill={fill} {...S} />
          <path d={upper} fill={`url(#mesh-${uid})`} opacity={0.35} />
          <path d="M236,148 C268,138 300,136 330,144 C312,152 270,154 236,148 Z" fill="#1d1a17" opacity={0.8} />
          <path d="M60,196 C120,190 220,190 340,194" fill="none" stroke={p.light} strokeOpacity={0.5} strokeDasharray="4 4" />
          {gloss("M80,176 C120,166 170,160 200,158")}
        </g>
      );
      break;
    }
  }

  return (
    <svg
      viewBox="0 0 400 280"
      className={className}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg1} />
          <stop offset="1" stopColor={bg2} />
        </linearGradient>
        <linearGradient id={`u-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.light} />
          <stop offset="0.45" stopColor={p.base} />
          <stop offset="1" stopColor={p.shade} />
        </linearGradient>
        <radialGradient id={`sh-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <pattern id={`mesh-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#000" opacity="0.28" />
        </pattern>
        <pattern id={`suede-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="5" height="5" fill="none" />
          <path d="M0,2.5 L5,2.5" stroke="#000" strokeOpacity="0.12" strokeWidth="1" />
          <circle cx="1.5" cy="1" r="0.6" fill="#fff" opacity="0.18" />
        </pattern>
      </defs>
      {plate && <rect width="400" height="280" fill={`url(#bg-${uid})`} />}
      <g transform="translate(200,146) scale(0.8) translate(-198,-140)">
        <ellipse cx="198" cy="234" rx="172" ry="13" fill={`url(#sh-${uid})`} />
        <g transform={mirror ? "translate(396,0) scale(-1,1)" : undefined}>{body}</g>
      </g>
    </svg>
  );
}

export const ShoeArt = memo(ShoeArtInner);
