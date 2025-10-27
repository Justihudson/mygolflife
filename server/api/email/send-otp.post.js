// server/api/email/send-otp.post.ts
export default defineEventHandler(async (event) => {
	const { email, pin, service } = await readBody(event);

	// Use Nodemailer, Resend, or your preferred email service
	await sendEmail({
		to: email,
		subject: `${service} OTP`,
		html: `<p>Your verification code for ${service} is: <code>${pin}</code>.</p>`,
	});
});
