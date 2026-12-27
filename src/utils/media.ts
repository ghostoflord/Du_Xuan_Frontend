import { appConfig } from '../app/config'

export function resolveMediaUrl(url?: string | null) {
	if (!url) {
		return ''
	}
	if (url.startsWith('http://') || url.startsWith('https://')) {
		return url
	}
	return `${appConfig.apiBaseUrl}${url}`
}
