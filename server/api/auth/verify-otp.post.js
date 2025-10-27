import { otpStore } from "../../utils/otpStore";

export default defineEventHandler(async (event) => {
	const { phone, otp } = await readBody(event);
	const record = otpStore.get(phone);
	if (!record) throw createError({ statusCode: 400, message: "No OTP found" });

	if (record.otp !== otp || Date.now() > record.expires) {
		throw createError({ statusCode: 401, message: "Invalid or expired OTP" });
	}

	// mock user
	const user = { name: "Test User", phone, email: `${phone}@example.com` };
	otpStore.delete(phone);

	// set HttpOnly cookie for session
	setCookie(event, "session", JSON.stringify(user), {
		httpOnly: true,
		maxAge: 3600,
	});

	return { user };
});
