import { renderToStaticMarkup } from "react-dom/server";
import type { CardData, CardOptions } from "../lib/types.ts";
import { ErrorCard } from "./ErrorCard.tsx";
import { LandscapeCard, LANDSCAPE_HEIGHT, LANDSCAPE_WIDTH } from "./LandscapeCard.tsx";
import { PortraitCard, PORTRAIT_HEIGHT, PORTRAIT_WIDTH } from "./PortraitCard.tsx";

export { LANDSCAPE_HEIGHT, LANDSCAPE_WIDTH, PORTRAIT_HEIGHT, PORTRAIT_WIDTH };

function svg(jsx: React.ReactElement): string {
  return `<?xml version="1.0" encoding="UTF-8"?>${renderToStaticMarkup(jsx)}`;
}

export function renderCardSvg(data: CardData): string {
  const orientation = data.options.orientation ?? "landscape";
  return svg(
    orientation === "portrait" ? <PortraitCard data={data} /> : <LandscapeCard data={data} />,
  );
}

export function renderErrorSvg(
  title: string,
  detail: string,
  options?: Partial<CardOptions>,
): string {
  return svg(
    <ErrorCard
      title={title}
      detail={detail}
      theme={options?.theme}
      accent={options?.accent}
      orientation={options?.orientation}
    />,
  );
}
