import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type Operation = {
  operationId?: string;
  summary?: string;
  description?: string;
  parameters?: Array<{ name: string; in: string; schema?: { type?: string } }>;
  responses?: Record<string, { content?: Record<string, { schema?: unknown }> }>;
};

const spec = JSON.parse(readFileSync(resolve(import.meta.dirname, "../public/openapi.json"), "utf8")) as {
  openapi: string;
  info: { title: string; description?: string };
  servers: Array<{ url: string }>;
  paths: Record<string, Record<string, Operation>>;
  components: { schemas: Record<string, unknown> };
};

const METHODS = ["get", "post", "put", "patch", "delete"];
const operations = Object.entries(spec.paths).flatMap(([path, item]) =>
  METHODS.filter((method) => item[method]).map((method) => ({ path, method, op: item[method]! })),
);

describe("public/openapi.json", () => {
  it("is OpenAPI 3.1 with the planned API host", () => {
    expect(spec.openapi).toMatch(/^3\.1\./);
    expect(spec.servers).toEqual([{ url: "https://api.getlinea.app" }]);
  });

  it("tells readers the hosted API is early access", () => {
    expect(spec.info.description?.toLowerCase()).toContain("early access");
  });

  it("describes every operation: id, text, typed parameters and a response schema", () => {
    expect(operations.length).toBeGreaterThan(40);
    for (const { path, method, op } of operations) {
      const where = `${method.toUpperCase()} ${path}`;
      expect(op.operationId, where).toBeTruthy();
      expect(op.description ?? op.summary, where).toBeTruthy();
      for (const parameter of op.parameters ?? []) {
        expect(parameter.schema?.type, `${where} ${parameter.name}`).toBeTruthy();
      }
      const success = Object.entries(op.responses ?? {}).filter(([status]) => status.startsWith("2"));
      expect(success.length, where).toBeGreaterThan(0);
    }
  });

  it("has unique operation ids that work as function names", () => {
    const ids = operations.map(({ op }) => op.operationId!);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z][A-Za-z0-9_]*$/);
  });

  it("documents error responses with the strict error envelope", () => {
    for (const { path, method, op } of operations) {
      const errors = Object.entries(op.responses ?? {}).filter(([status]) => /^[45]/.test(status));
      expect(errors.length, `${method.toUpperCase()} ${path}`).toBeGreaterThan(0);
      for (const [, response] of errors) {
        const schema = JSON.stringify(response.content?.["application/json"]?.schema);
        expect(schema).toContain('"error"');
        expect(schema).toContain('"code"');
        expect(schema).toContain('"message"');
      }
    }
    expect(JSON.stringify(spec.paths)).toContain("resource_not_found");
  });
});
