// SMS Service class for sending messages
export class SMSService {
	constructor(config) {
		this.id = config.id;
		this.secret = config.secret;
		this.baseUrl = config.baseUrl;
		this.cacheKey = "sms_api_token";
	}

	/**
	 * Get authentication token (with caching)
	 */
	async getToken() {
		// Check if we have a cached token (in memory for now)
		const cachedToken = this.getCachedToken();
		if (cachedToken) {
			return cachedToken;
		}

		try {
			const token = await this.authenticate();
			return token;
		} catch (error) {
			console.error("SMS authentication failed:", error);
			throw error;
		}
	}

	/**
	 * Authenticate with SMS API using Basic Auth
	 */
	async authenticate() {
		try {
			// Create Basic Auth header
			const credentials = btoa(`${this.id}:${this.secret}`);

			const response = await $fetch(`${this.baseUrl}/Authentication`, {
				method: "GET",
				headers: {
					Authorization: `Basic ${credentials}`,
					"Content-Type": "application/json",
				},
			});

			// Cache the token with expiration
			this.cacheToken(response.token, response.expiresInMinutes);

			return response.token;
		} catch (error) {
			console.error("SMS API authentication failed:", error);
			throw new Error("Failed to authenticate with SMS API");
		}
	}

	/**
	 * Send SMS message
	 */
	async sendMessage(cell, message) {
		try {
			const token = await this.getToken();

			const response = await $fetch(`${this.baseUrl}/BulkMessages`, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
				},
				body: {
					messages: [
						{
							content: message,
							destination: cell,
						},
					],
				},
			});

			// Optional: Check for errors in response
			// if (response.parts?.errorReport && !this.hasErrors(response.parts.errorReport)) {
			//     console.warn('SMS API returned errors:', response.parts.errorReport);
			// }

			console.log(`SMS sent to ${cell}: ${message}`);
			return response.eventId;
		} catch (error) {
			console.error("SMS sending failed:", error);
			throw error;
		}
	}

	/**
	 * Cache token in memory/localStorage with expiration
	 */
	cacheToken(token, expiresInMinutes) {
		const expirationTime = Date.now() + expiresInMinutes * 60 * 1000;
		const tokenData = {
			token,
			expiresAt: expirationTime,
		};

		// Store in memory (you could also use localStorage if needed)
		this._cachedTokenData = tokenData;

		// Optional: Store in localStorage for persistence
		if (typeof localStorage !== "undefined") {
			localStorage.setItem(this.cacheKey, JSON.stringify(tokenData));
		}
	}

	/**
	 * Get cached token if it's still valid
	 */
	getCachedToken() {
		// First check memory cache
		if (this._cachedTokenData) {
			if (Date.now() < this._cachedTokenData.expiresAt) {
				return this._cachedTokenData.token;
			} else {
				// Token expired, clear it
				this._cachedTokenData = null;
			}
		}

		// Check localStorage as fallback
		if (typeof localStorage !== "undefined") {
			try {
				const cachedData = localStorage.getItem(this.cacheKey);
				if (cachedData) {
					const tokenData = JSON.parse(cachedData);
					if (Date.now() < tokenData.expiresAt) {
						this._cachedTokenData = tokenData; // Update memory cache
						return tokenData.token;
					} else {
						// Token expired, remove from localStorage
						localStorage.removeItem(this.cacheKey);
					}
				}
			} catch (error) {
				console.warn("Failed to parse cached token:", error);
				localStorage.removeItem(this.cacheKey);
			}
		}

		return null;
	}

	/**
	 * Check if the SMS response has errors
	 */
	hasErrors(errorReport) {
		return (
			!errorReport.noNetwork &&
			!errorReport.duplicates &&
			!errorReport.optedOuts &&
			errorReport.faults &&
			errorReport.faults.length === 0
		);
	}

	/**
	 * Clear cached token (useful for testing or logout)
	 */
	clearCache() {
		this._cachedTokenData = null;
		if (typeof localStorage !== "undefined") {
			localStorage.removeItem(this.cacheKey);
		}
	}
}

// Mock SMS Service for development/testing
export class MockSMSService {
	constructor(config) {
		this.config = config;
	}

	async getToken() {
		console.log("🔐 MOCK: Getting SMS API token");
		return "mock-token-" + Date.now();
	}

	async authenticate() {
		console.log("🔐 MOCK: Authenticating with SMS API");
		return "mock-token-" + Date.now();
	}

	async sendMessage(cell, message) {
		console.log(`📱 MOCK SMS to ${cell}: ${message}`);

		// Simulate API delay
		await new Promise((resolve) => setTimeout(resolve, 500));

		return "mock-event-id-" + Date.now();
	}

	clearCache() {
		console.log("🗑️ MOCK: Clearing SMS cache");
	}
}

// Factory function to create the appropriate SMS service
export function createSMSService(config, isDevelopment = false) {
	if (isDevelopment || config.mock) {
		return new MockSMSService(config);
	}
	return new MyMobileService(config);
}
