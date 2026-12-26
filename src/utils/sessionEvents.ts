export const SESSION_EXPIRED_EVENT = 'duxuan:session-expired'

const SKIP_UNAUTHORIZED_PATHS = ['/api/auth/login', '/api/auth/register', '/api/users/me', '/api/health']

export function shouldNotifyUnauthorized(path: string) {
	return !SKIP_UNAUTHORIZED_PATHS.some((item) => path.startsWith(item))
}

export function notifySessionExpired() {
	window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
}
