import { NextResponse } from "next/server";

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionsPayload {
  configured: boolean;
  username: string | null;
  profileUrl: string | null;
  total: number;
  publicRepos: number | null;
  followers: number | null;
  days: ContributionDay[];
  error?: string;
}

export const revalidate = 3600;

async function fetchPublicProfileStats(
  username: string,
  token?: string,
): Promise<{ publicRepos: number | null; followers: number | null }> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "portfolio-github-stats",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!res.ok) {
      return { publicRepos: null, followers: null };
    }

    const data = (await res.json()) as {
      public_repos?: unknown;
      followers?: unknown;
    };

    return {
      publicRepos:
        typeof data.public_repos === "number" ? data.public_repos : null,
      followers: typeof data.followers === "number" ? data.followers : null,
    };
  } catch {
    return { publicRepos: null, followers: null };
  }
}

export async function GET() {
  const username = process.env.GITHUB_USERNAME?.trim() || "jenil-149";
  const token = process.env.GITHUB_TOKEN?.trim() || "";

  if (!username) {
    return NextResponse.json<ContributionsPayload>({
      configured: false,
      username: null,
      profileUrl: null,
      total: 0,
      publicRepos: null,
      followers: null,
      days: [],
    });
  }

  const profileUrl = `https://github.com/${encodeURIComponent(username)}`;

  // 1. Prefer official GitHub GraphQL API when a token is configured
  if (token) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            repositories(privacy: PUBLIC) {
              totalCount
            }
            followers {
              totalCount
            }
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }
      `;

      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { login: username } }),
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const json = await res.json();
        const user = json?.data?.user;
        const cal = user?.contributionsCollection?.contributionCalendar;
        if (cal) {
          const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };
          const days: ContributionDay[] = [];
          for (const week of cal.weeks ?? []) {
            for (const d of week.contributionDays ?? []) {
              days.push({
                date: String(d.date),
                count: Number(d.contributionCount) || 0,
                level: levelMap[String(d.contributionLevel)] ?? 0,
              });
            }
          }

          const publicRepos =
            typeof user?.repositories?.totalCount === "number"
              ? user.repositories.totalCount
              : null;
          const followers =
            typeof user?.followers?.totalCount === "number"
              ? user.followers.totalCount
              : null;

          return NextResponse.json<ContributionsPayload>({
            configured: true,
            username,
            profileUrl,
            total: Number(cal.totalContributions) || 0,
            publicRepos,
            followers,
            days,
          });
        }
      }
    } catch {
      // Fall through to public contributions endpoint
    }
  }

  // 2. Fallback: public contributions JSON API + GitHub REST user profile (real data, no token required)
  const profileStatsPromise = fetchPublicProfileStats(username, token);
  try {
    const [res, profileStats] = await Promise.all([
      fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
        { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) },
      ),
      profileStatsPromise,
    ]);

    if (!res.ok) {
      return NextResponse.json<ContributionsPayload>({
        configured: true,
        username,
        profileUrl,
        total: 0,
        publicRepos: profileStats.publicRepos,
        followers: profileStats.followers,
        days: [],
        error: "Unable to fetch live GitHub activity right now.",
      });
    }

    const data = (await res.json()) as {
      total?: { lastYear?: number };
      contributions?: Array<{ date: string; count: number; level: number }>;
    };

    const days: ContributionDay[] = (data.contributions ?? []).map((d) => ({
      date: d.date,
      count: d.count,
      level: Math.min(4, Math.max(0, d.level)) as 0 | 1 | 2 | 3 | 4,
    }));

    const total =
      typeof data.total?.lastYear === "number"
        ? data.total.lastYear
        : days.reduce((sum, d) => sum + d.count, 0);

    return NextResponse.json<ContributionsPayload>({
      configured: true,
      username,
      profileUrl,
      total,
      publicRepos: profileStats.publicRepos,
      followers: profileStats.followers,
      days,
    });
  } catch {
    const profileStats = await profileStatsPromise;
    return NextResponse.json<ContributionsPayload>({
      configured: true,
      username,
      profileUrl,
      total: 0,
      publicRepos: profileStats.publicRepos,
      followers: profileStats.followers,
      days: [],
      error: "Unable to fetch live GitHub activity right now.",
    });
  }
}
