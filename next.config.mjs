export default {
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["sharp"],
  outputFileTracingIncludes: { "/media/*": ["./content/images/**/*"] },
  outputFileTracingExcludes: { "/*": ["./data/**/*"] },
};
