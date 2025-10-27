import { otpStore } from "../../utils/otpStore";

export default defineEventHandler(async (event) => {
	const { phone, method } = await readBody(event);
	if (!phone) throw createError({ statusCode: 400, message: "Missing phone" });

	const otp = Math.floor(100000 + Math.random() * 900000).toString();
	otpStore.set(phone, { otp, expires: Date.now() + 5 * 60 * 1000 });

	console.log(`OTP for ${phone}: ${otp} (${method})`); // simulate SMS/email send

	return { success: true };
});
