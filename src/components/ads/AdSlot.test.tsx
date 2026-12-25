import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdSlot, type AdPlacement } from "./AdSlot";

const placements: AdPlacement[] = ["sidebar", "footer", "post-game"];

afterEach(() => vi.unstubAllEnvs());

describe("AdSlot", () => {
  it.each(placements)("mostra o placeholder de %s em desenvolvimento", (placement) => {
    vi.stubEnv("NODE_ENV", "development");
    const html = renderToStaticMarkup(<AdSlot placement={placement} />);
    expect(html).toContain(`data-ad-placement="${placement}"`);
  });

  it.each(placements)("não renderiza %s em produção", (placement) => {
    vi.stubEnv("NODE_ENV", "production");
    expect(renderToStaticMarkup(<AdSlot placement={placement} />)).toBe("");
  });
});
