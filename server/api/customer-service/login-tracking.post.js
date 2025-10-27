// Proxy endpoint for customer service login tracking
export default defineEventHandler(async (event) => {
	const { cell, time, _businessKey } = await readBody(event);
	const config = useRuntimeConfig();

	try {
		const response = await $fetch(
			`${config.customerServiceUrl}/login-tracking`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: {
					cell,
					time,
					businessKey: _businessKey,
				},
			}
		);

		return response;
	} catch (error) {
		console.error("Customer service login tracking failed:", error);
		throw createError({
			statusCode: error.status || 500,
			statusMessage: error.data?.message || "Login tracking failed",
		});
	}
});
