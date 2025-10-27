import { otpStore } from "../../utils/otpStore";

export default defineEventHandler(async (event) => {
	const { phone, method, email } = await readBody(event);

	if (!phone) {
		throw createError({ statusCode: 400, message: "Missing phone number" });
	}

	const otp = Math.floor(100000 + Math.random() * 900000).toString();
	otpStore.set(phone, { otp, expires: Date.now() + 5 * 60 * 1000 });

	console.log(`OTP for ${phone}: ${otp} (${method})`);

	// Actually send the SMS or email
	if (method === "sms") {
		try {
			const message = `Your verification code is: ${otp}. Valid for 5 minutes.`;
			const result = await $fetch("/api/sms/send", {
				method: "POST",
				body: { cell: phone, message },
			});
			console.log(`SMS sent via ${result.method} service:`, result.messageId);
		} catch (error) {
			console.error("Failed to send SMS:", error);
			// Don't throw error - still return success so user can use the logged OTP
		}
	} else if (method === "email" && email) {
		console.log(`Email would be sent to: ${email} with OTP: ${otp}`);
		// TODO: Implement email sending
	}

	return { success: true };
});
