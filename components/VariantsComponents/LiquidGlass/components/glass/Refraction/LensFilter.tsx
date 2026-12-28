interface LensFilterProps {
  id: string;
  map: string;
  width: number;
  height: number;
  filterScale: number;
  dispersion: number;
}

// R, G, B channel alag karne ki matrices
const CHANNELS = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

export function LensFilter({
  id,
  map,
  width,
  height,
  filterScale,
  dispersion,
}: LensFilterProps) {
  const split = Math.max(0, Math.min(20, dispersion)) * 0.015;

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: "absolute", pointerEvents: "none" }}
    >
      <defs>
        <filter
          id={id}
          filterUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={width}
          height={height}
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={map}
            x="0"
            y="0"
            width={width}
            height={height}
            preserveAspectRatio="none"
            result="lensMap"
          />

          {split === 0 ? (
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale={filterScale}
              xChannelSelector="R"
              yChannelSelector="G"
              result="bent"
            />
          ) : (
            <>
              {CHANNELS.map((values, i) => (
                <feDisplacementMap
                  key={`d${i}`}
                  in="SourceGraphic"
                  in2="lensMap"
                  scale={filterScale * (1 - i * split)}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result={`d${i}`}
                />
              ))}
              {CHANNELS.map((values, i) => (
                <feColorMatrix
                  key={`c${i}`}
                  in={`d${i}`}
                  type="matrix"
                  values={values}
                  result={`c${i}`}
                />
              ))}
              <feBlend in="c0" in2="c1" mode="screen" result="rg" />
              <feBlend in="rg" in2="c2" mode="screen" result="bent" />
            </>
          )}
        </filter>
      </defs>
    </svg>
  );
}