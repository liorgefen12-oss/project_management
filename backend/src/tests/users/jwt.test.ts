import { describe, it, expect } from "vitest";
import { createJwtService } from "../../functions/authentication/jwt.js";

const userId = "3f2b8c1e-5a4d-4e6f-9b7a-1c2d3e4f5a6b";
const jwtService = createJwtService("x".repeat(32));
//jwt functions for fake secret x*32

describe("jwt service", () => {
  it("verifies userId/token connections", () => {
    const token = jwtService.createToken(userId);
    expect(jwtService.verifyToken(token)).toBe(userId);
  });

  it("rejects a token signed with a different secret", () => {
    const other = createJwtService("y".repeat(32)); //jwt service for a different secret
    const other_token = other.createToken(userId);
    expect(() => jwtService.verifyToken(other_token)).toThrow();
  });
});
