import { describe, expect, it } from "vitest";
import { canManageListing } from "@/lib/listing-management";

describe("Listing management ownership", () => {
  it("allows an owner to manage their listing", () => {
    expect(canManageListing("owner-1", "owner-1")).toBe(true);
  });
  it("does not allow a different account to manage a listing", () => {
    expect(canManageListing("owner-1", "owner-2")).toBe(false);
  });
  it("does not allow signed-out visitors or ownerless examples", () => {
    expect(canManageListing("owner-1", undefined)).toBe(false);
    expect(canManageListing(null, "owner-1")).toBe(false);
  });
});