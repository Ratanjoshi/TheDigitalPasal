import { describe, expect, it } from "vitest";

import { getFirstName, getNameFromEmail } from "@/lib/user";

describe("user names", () => {
  it("builds a display name from an email address", () => {
    expect(getNameFromEmail("roshan.joshi99@example.com")).toBe("Roshan Joshi");
    expect(getNameFromEmail("12345@example.com")).toBe("Customer");
  });

  it("returns the capitalised first name", () => {
    expect(getFirstName("roshan joshi")).toBe("Roshan");
  });
});
