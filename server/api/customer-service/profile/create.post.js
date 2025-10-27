// Proxy endpoint for customer service profile creation
export default defineEventHandler(async (event) => {
	const { cell, first_name, surname, gender, _businessKey } = await readBody(
		event
	);
	const config = useRuntimeConfig();

	try {
		const response = await $fetch(
			`${config.customerServiceUrl}/profile/create`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: {
					cell,
					first_name,
					surname,
					gender,
					businessKey: _businessKey,
				},
			}
		);

		return response;
	} catch (error) {
		console.error("Customer service profile creation failed:", error);
		throw createError({
			statusCode: error.status || 500,
			statusMessage: error.data?.message || "Profile creation failed",
		});
	}
});
