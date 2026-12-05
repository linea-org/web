import { describe, expect, it } from "vitest";
import { COMPANY_NAME, CONTACT_EMAIL, POSTAL_ADDRESS } from "./company";
import { organizationNode, siteGraph } from "./schema";

describe("Organization structured data", () => {
  const org = organizationNode() as Record<string, unknown>;

  it("names the company and gives a contact point with an email", () => {
    expect(org["@type"]).toBe("Organization");
    expect(org.name).toBe(COMPANY_NAME);
    expect(org.email).toBe(CONTACT_EMAIL);
    expect(org.contactPoint).toEqual({
      "@type": "ContactPoint",
      contactType: "customer support",
      email: CONTACT_EMAIL,
      availableLanguage: "English",
    });
  });

  it("claims no address while none is published", () => {
    expect(POSTAL_ADDRESS).toBeNull();
    expect("address" in org).toBe(false);
  });

  it("includes a PostalAddress as soon as one is configured", () => {
    const withAddress = organizationNode({
      streetAddress: "1 Example Street",
      addressLocality: "Springfield",
      addressCountry: "US",
    }) as Record<string, unknown>;
    expect(withAddress.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "1 Example Street",
      addressLocality: "Springfield",
      addressCountry: "US",
    });
  });

  it("is the Organization in the site graph", () => {
    const graph = siteGraph()["@graph"] as Array<Record<string, unknown>>;
    expect(graph.find((node) => node["@type"] === "Organization")).toEqual(org);
  });
});
