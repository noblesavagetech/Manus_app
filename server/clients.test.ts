import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("clients router", () => {
  it("should list clients for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.clients.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new client", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const clientData = {
      clientType: "individual" as const,
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      ssn: "123-45-6789",
      filingStatus: "single" as const,
    };

    const result = await caller.clients.create(clientData);

    expect(result).toBeDefined();
  });
});

describe("dashboard router", () => {
  it("should return dashboard statistics", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.stats();

    expect(result).toHaveProperty("clientCount");
    expect(result).toHaveProperty("documentCount");
    expect(result).toHaveProperty("taxReturnCount");
    expect(result).toHaveProperty("pendingDocuments");
    expect(typeof result?.clientCount).toBe("number");
  });
});
