// Use the branded www origin for generated canonicals and site URLs.
// Keep environment-specific hosts, but normalize the production apex host.
const configuredSiteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.engined.co.uk",
);
if (configuredSiteUrl.hostname.toLowerCase() === "engined.co.uk") {
  configuredSiteUrl.hostname = "www.engined.co.uk";
}
export const SITE_URL = configuredSiteUrl.origin.replace(/\/+$/, "");
export const SITE_HOST = configuredSiteUrl.hostname;
export const SITE_NAME = "Engined";
export const SITE_PHONE = process.env.NEXT_PUBLIC_SITE_PHONE || "";
