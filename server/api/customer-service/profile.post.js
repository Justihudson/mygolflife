// Proxy endpoint for customer service profile requests
export default defineEventHandler(async (event) => {
	const { cell, _businessKey } = await readBody(event);
	const config = useRuntimeConfig();

	try {
		const response = await $fetch(`${config.customerServiceUrl}/profile`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: {
				cell,
				businessKey: _businessKey,
			},
		});

		return response;
	} catch (error) {
		console.error("Customer service profile request failed:", error);
		throw createError({
			statusCode: error.status || 500,
			statusMessage: error.data?.message || "Profile request failed",
		});
	}
});
