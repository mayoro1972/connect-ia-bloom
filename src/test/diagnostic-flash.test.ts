import { describe, expect, it } from "vitest";
import { computeFlashResult, flashQuestions } from "@/data/diagnosticFlash";

const answers = Object.fromEntries(flashQuestions.map((q) => [q.id, 1]));

describe("Diagnostic IA Flash : choix des cas d'usage", () => {
  it("ne propose pas l'agence immobilière à un commerce", () => {
    const r = computeFlashResult(answers, { sector: "Commerce et distribution", size: "11 à 50 personnes", challenges: ["relation-client", "commercial"] });
    expect(r.useCases.map((u) => u.id)).not.toContain("immo");
    expect(r.useCases).toHaveLength(3);
  });
  it("la propose bien à une agence immobilière", () => {
    const r = computeFlashResult(answers, { sector: "Immobilier", size: "1 à 10 personnes", challenges: ["commercial"] });
    expect(r.useCases.map((u) => u.id)).toContain("immo");
  });
  it("réserve la téléconsultation au secteur santé", () => {
    const r = computeFlashResult(answers, { sector: "Banque, finance, assurance", size: "51 à 250 personnes", challenges: ["sante"] });
    expect(r.useCases.map((u) => u.id)).not.toContain("teleconsultation");
  });
});
