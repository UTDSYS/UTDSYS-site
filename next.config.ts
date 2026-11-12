import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Both research landing pages were retired for one Our Work page; the
      // studies and reports under them keep their addresses.
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/quantitative-research", destination: "/work#quantitative", permanent: true },
      { source: "/fundamental-research", destination: "/work#fundamental", permanent: true },
      // Contact merged into Get involved; old links land on its channels.
      { source: "/contact", destination: "/get-involved#contact", permanent: true },
      // The blog was retired; send old links home.
      { source: "/blog", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
