import { env } from 'node:process';

/** Only emit public Cache-Control headers in production so dev reloads never serve stale __data.json. */
export function setArchiveCache(
	setHeaders: (headers: Record<string, string>) => void,
	maxAge = 3600,
	sMaxAge = 86400
): void {
	if (env.NODE_ENV === 'production') {
		setHeaders({ 'Cache-Control': `public, max-age=${maxAge}, s-maxage=${sMaxAge}` });
	}
}
