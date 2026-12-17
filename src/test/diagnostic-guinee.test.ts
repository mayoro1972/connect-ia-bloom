import { describe, expect, it } from "vitest";
import { computeFlashResult, flashQuestions, flashSocleQuestions, flashUseCases } from "@/data/diagnosticFlash";
import { countryFromParam, localizeDeep, localizeFlashQuestions, localizeText } from "@/data/diagnosticGuinee";

const profile = { sector: "Banque, finance, assurance" as const, size: "11 à 50 personnes" as const, challenges: ["courrier" as const] };
const answers = Object.fromEntries(flashQuestions.map((q) => [q.id, 1]));

describe("version Guinée des diagnostics", () => {
  it("n'active la Guinée que sur ?pays=gn", () => {
    expect(countryFromParam("gn")).toBe("gn");
    expect(countryFromParam(" GN ")).toBe("gn");
    expect(countryFromParam(null)).toBe("ci");
    expect(countryFromParam("sn")).toBe("ci");
  });

  it("ne modifie rien pour la Côte d'Ivoire", () => {
    const r = computeFlashResult(answers, profile);
    expect(localizeDeep(r, "ci")).toEqual(r);
    expect(localizeFlashQuestions(flashQuestions, "ci")).toEqual(flashQuestions);
  });

  it("remplace le cadre légal et les villes en Guinée", () => {
    expect(localizeText("Avez-vous une loi n° 2013-450 à Abidjan ?", "gn")).toBe("Avez-vous une loi L/2016/037/AN à Conakry ?");
    const gouv2 = localizeFlashQuestions(flashQuestions, "gn").find((q) => q.id === "gouv-2");
    expect(gouv2?.text).toContain("L/2016/037/AN");
    expect(gouv2?.text).not.toMatch(/ARTCI|2013-450/);
  });

  it("retire Nettelecom des libellés guinéens", () => {
    expect(localizeText("TransferAI Africa et Nettelecom utilisent ces informations", "gn")).toBe("TransferAI Africa utilisent ces informations");
  });

  it("ne laisse aucune mention ivoirienne dans le résultat guinéen", () => {
    const r = localizeDeep(computeFlashResult(answers, profile), "gn");
    const texts = JSON.stringify(r);
    expect(texts).not.toMatch(/2013-450|ARTCI|Côte d'Ivoire|Abidjan/);
    const socle = JSON.stringify(localizeDeep(flashSocleQuestions, "gn"));
    expect(socle).not.toMatch(/Côte d'Ivoire/);
    expect(flashUseCases.length).toBeGreaterThan(0);
  });
});
