// Only known-safe Vercel system variables go out, never the raw environment.
export function GET(): Response {
  return Response.json(
    {
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
      env: process.env.VERCEL_ENV ?? 'development',
      region: process.env.VERCEL_REGION ?? 'local',
      nodeVersion: process.version,
    },
    // The values change only with a new deployment, which purges Vercel's CDN cache.
    { headers: { 'Cache-Control': 'public, s-maxage=3600' } },
  );
}
