import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique } = vi.hoisted(() => ({ findUnique: vi.fn() }));
vi.mock("@rankforge/db", () => ({ db: { user: { findUnique } } }));
vi.mock("@auth/prisma-adapter", () => ({ PrismaAdapter: vi.fn() }));

describe("demo authentication", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("GOOGLE_CLIENT_ID", undefined);
    vi.stubEnv("GOOGLE_CLIENT_SECRET", undefined);
    vi.stubEnv("NEXTAUTH_SECRET", undefined);
    vi.stubEnv("RANKFORGE_ENABLE_LOCAL_DEMO", undefined);
    findUnique.mockReset().mockResolvedValue({ id: "demo", email: "demo@rankforge.local" });
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["production", "true"],
    ["development", undefined],
  ] as const)("returns no session in %s with opt-in %s", async (nodeEnv, demoFlag) => {
    vi.stubEnv("NODE_ENV", nodeEnv);
    vi.stubEnv("RANKFORGE_ENABLE_LOCAL_DEMO", demoFlag);
    const { getAppSession } = await import("./auth");

    expect(await getAppSession()).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("uses the seeded account only with an explicit development opt-in", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("RANKFORGE_ENABLE_LOCAL_DEMO", "true");
    const { getAppSession } = await import("./auth");

    expect((await getAppSession())?.user?.id).toBe("demo");
  });
});
