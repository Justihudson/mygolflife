export default defineEventHandler(async (event) => {
	const { cell, countryCode, email } = await readBody(event);

	if (!cell || !countryCode) {
		throw createError({
			statusCode: 400,
			message: "Missing cell phone or country code",
		});
	}

	const fullPhone = countryCode + cell;

	try {
		// Use direct API call to customer service instead of composable
		const config = useRuntimeConfig();

		let profile = null;
		try {
			profile = await $fetch(`${config.customerServiceUrl}/profile`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: {
					cell: fullPhone,
					businessKey: "MGL", // Default to golf, you might want to make this dynamic
				},
			});
		} catch (profileError) {
			console.log("No existing profile found for user:", fullPhone);
		}

		if (profile && profile.FirstName) {
			// User exists and has a profile
			return {
				registered: true,
				obfuscatedEmail: profile.PrimaryEmail
					? obfuscateEmail(profile.PrimaryEmail)
					: null,
				business: {
					name: determineBusiness(profile),
					id: profile.Region || "unknown",
				},
				profile: {
					firstName: profile.FirstName,
					surname: profile.Surname,
					region: profile.Region,
					province: profile.province,
					hasGolfAccess: profile.on_portalgolf === 1,
					hasCyclingAccess: profile.on_portalcycling === 1,
					isBlocked: profile.blocked_golf || profile.blocked_cycling,
				},
			};
		}

		// User doesn't exist or has no profile
		return {
			registered: false,
			obfuscatedEmail: null,
			business: null,
			profile: null,
		};
	} catch (error) {
		console.error("Customer service query failed:", error);

		// If customer service fails, fall back to allowing registration
		return {
			registered: false,
			obfuscatedEmail: null,
			business: null,
			profile: null,
			error: "Could not verify registration status",
		};
	}
});

// Helper function to obfuscate email
function obfuscateEmail(email) {
	if (!email) return null;
	const [local, domain] = email.split("@");
	const obfuscatedLocal =
		local.charAt(0) +
		"*".repeat(Math.max(0, local.length - 2)) +
		local.charAt(local.length - 1);
	return `${obfuscatedLocal}@${domain}`;
}

// Helper function to determine business based on profile
function determineBusiness(profile) {
	if (profile.on_portalgolf === 1 && profile.on_portalcycling === 1) {
		return "Multi-Sport Member";
	} else if (profile.on_portalgolf === 1) {
		return "Golf Member";
	} else if (profile.on_portalcycling === 1) {
		return "Cycling Member";
	}
	return "General Member";
}
