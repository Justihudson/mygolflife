import { otpStore } from "../../utils/otpStore";

export default defineEventHandler(async (event) => {
	const { phone, otp } = await readBody(event);

	if (!phone || !otp) {
		throw createError({ statusCode: 400, message: "Missing phone or OTP" });
	}

	const record = otpStore.get(phone);
	if (!record) {
		throw createError({ statusCode: 400, message: "No OTP found" });
	}

	if (record.otp !== otp || Date.now() > record.expires) {
		throw createError({ statusCode: 401, message: "Invalid or expired OTP" });
	}

	try {
		// Get user profile from customer service using direct API calls
		const config = useRuntimeConfig();

		// Try to get user profile
		let profile = null;
		try {
			profile = await $fetch(`${config.customerServiceUrl}/profile`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-BUSINESS-UNIT": "MGL",
				},
				body: {
					cell: phone,
				},
			});
		} catch (profileError) {
			console.log("No existing profile found for user:", phone);
		}

		let user;
		if (profile && profile.FirstName) {
			// Existing user - use their profile data
			user = {
				name: `${profile.FirstName} ${profile.Surname || ""}`.trim(),
				phone,
				email:
					profile.PrimaryEmail || `${phone.replace(/\D/g, "")}@example.com`,
				firstName: profile.FirstName,
				surname: profile.Surname,
				region: profile.Region,
				province: profile.province,
				hasGolfAccess: profile.on_portalgolf === 1,
				hasCyclingAccess: profile.on_portalcycling === 1,
				isBlocked: profile.blocked_golf || profile.blocked_cycling,
				profilePicture: profile.ProfilePicture,
				isExistingUser: true,
			};

			// Track successful login
			try {
				await $fetch(`${config.customerServiceUrl}/login-tracking`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: {
						cell: phone,
						time: Math.floor(Date.now() / 1000),
						businessKey: "MGL",
					},
				});
			} catch (trackingError) {
				console.log(
					"Login tracking failed, but continuing:",
					trackingError.message
				);
			}
		} else {
			// New user - create minimal user object
			user = {
				name: "New User",
				phone,
				email: `${phone.replace(/\D/g, "")}@example.com`,
				isExistingUser: false,
				needsProfile: true,
			};
		}

		otpStore.delete(phone);

		// Set HttpOnly cookie for session
		setCookie(event, "session", JSON.stringify(user), {
			httpOnly: true,
			maxAge: 3600,
		});

		return { user };
	} catch (error) {
		console.error("Error fetching user profile:", error);

		// Fallback - create basic user if customer service fails
		const user = {
			name: "User",
			phone,
			email: `${phone.replace(/\D/g, "")}@example.com`,
			isExistingUser: false,
			needsProfile: true,
			error: "Could not load profile",
		};

		otpStore.delete(phone);

		setCookie(event, "session", JSON.stringify(user), {
			httpOnly: true,
			maxAge: 3600,
		});

		return { user };
	}
});
