/** @type {import('next').NextConfig} */
const hubPages = require("./src/data/hubPage.json");

function engineBrandSlug(brand) {
  const slug = String(brand || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug}-engine`;
}

const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/privacy",
        has: [{ type: "host", value: "engined.co.uk" }],
        destination: "https://www.engined.co.uk/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms",
        has: [{ type: "host", value: "engined.co.uk" }],
        destination: "https://www.engined.co.uk/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/privacy",
        has: [{ type: "host", value: "www.engined.co.uk" }],
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms",
        has: [{ type: "host", value: "www.engined.co.uk" }],
        destination: "/terms-and-conditions",
        permanent: true,
      },
      ...Object.entries(hubPages).map(([engineSlug, page]) => ({
        source: `/engines/${engineSlug}`,
        destination: `/engines/${engineBrandSlug(page.hero?.brand)}/${engineSlug}`,
        permanent: true,
      })),
      {
        source: "/:path*",
        has: [{ type: "host", value: "engined.co.uk" }],
        destination: "https://www.engined.co.uk/:path*",
        permanent: true,
      },
    ];
  },
  experimental: {
    // listing pages read src/data/listings/** at request time (fs), which file tracing cannot see
    outputFileTracingIncludes: {
      "/engines/[engineSlug]/[applicationSlug]": ["./src/data/listings/**/*"],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

module.exports = nextConfig;
