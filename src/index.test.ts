import { describe, expect, test, vi, beforeEach } from "vitest";
import { plugin } from "./index";

vi.mock("node:fs/promises");

const readFileMock = vi.mocked((await import("node:fs/promises")).readFile);
const fn = plugin.templateFunctions![0]!;
const ctx = {} as never;

beforeEach(() => vi.clearAllMocks());

describe("json.readFile", () => {
  test("has the correct name", () => {
    expect(fn.name).toBe("json.readFile");
  });

  test("returns null when path is empty", async () => {
    const result = await fn.onRender!(ctx, { values: { path: "" } });
    expect(result).toBeNull();
    expect(readFileMock).not.toHaveBeenCalled();
  });

  test("escapes newlines so the output is safe inside a JSON string", async () => {
    readFileMock.mockResolvedValue("line1\nline2" as never);
    const result = await fn.onRender!(ctx, { values: { path: "/some/file.md" } });
    expect(result).toBe("line1\\nline2");
    expect(JSON.parse(`{"t":"${result}"}`).t).toBe("line1\nline2");
  });

  test("escapes double quotes", async () => {
    readFileMock.mockResolvedValue('say "hello"' as never);
    const result = await fn.onRender!(ctx, { values: { path: "/f" } });
    expect(result).toBe('say \\"hello\\"');
    expect(JSON.parse(`{"t":"${result}"}`).t).toBe('say "hello"');
  });

  test("escapes backslashes", async () => {
    readFileMock.mockResolvedValue("C:\\Users\\foo" as never);
    const result = await fn.onRender!(ctx, { values: { path: "/f" } });
    expect(result).toBe("C:\\\\Users\\\\foo");
    expect(JSON.parse(`{"t":"${result}"}`).t).toBe("C:\\Users\\foo");
  });

  test("handles Unicode characters without escaping them", async () => {
    readFileMock.mockResolvedValue("नमस्ते 🌍" as never);
    const result = await fn.onRender!(ctx, { values: { path: "/f" } });
    expect(result).toBe("नमस्ते 🌍");
  });

  test("round-trips a realistic system prompt", async () => {
    const prompt = `You are a helpful assistant.\n\nRules:\n- Be concise\n- Use "quotes" carefully\n- Avoid C:\\paths`;
    readFileMock.mockResolvedValue(prompt as never);
    const result = await fn.onRender!(ctx, { values: { path: "/f" } });
    expect(JSON.parse(`{"t":"${result}"}`).t).toBe(prompt);
  });
});
