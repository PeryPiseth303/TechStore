import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.STOREFRONT_URL || "https://techstore.local";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/checkout/", "/account", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
