import { describe, expect, it } from "vitest";
import { formatPrice, isValidBrPhone, matchesFilters, waLink } from "@/lib/listings";

const apto = { neighborhood: "Nazaré", deal: "aluguel", price: 2500, bedrooms: 2, kind: "imovel" };

describe("busca", () => {
  it("filtra por bairro", () => {
    expect(matchesFilters(apto, { bairro: "Marco" })).toBe(false);
    expect(matchesFilters(apto, { bairro: "Nazaré" })).toBe(true);
  });
  it("filtra por venda ou aluguel", () => {
    expect(matchesFilters(apto, { tipo: "venda" })).toBe(false);
  });
  it("filtra por faixa de preço", () => {
    expect(matchesFilters(apto, { min: 3000 })).toBe(false);
    expect(matchesFilters(apto, { max: 2000 })).toBe(false);
    expect(matchesFilters(apto, { min: 2000, max: 3000 })).toBe(true);
  });
  it("quartos é mínimo", () => {
    expect(matchesFilters(apto, { quartos: 3 })).toBe(false);
    expect(matchesFilters(apto, { quartos: 2 })).toBe(true);
  });
});

describe("contato", () => {
  it("empreendimento mostra preço a partir de", () => {
    expect(formatPrice({ price: 300000, deal: "venda", kind: "empreendimento" })).toMatch(/^a partir de/);
  });
  it("WhatsApp adiciona 55 ao número com DDD", () => {
    expect(waLink("(91) 98888-0001", "oi")).toBe("https://wa.me/5591988880001?text=oi");
  });
  it("valida celular com DDD", () => {
    expect(isValidBrPhone("91 98888-0001")).toBe(true);
    expect(isValidBrPhone("98888-0001")).toBe(false);
  });
});
