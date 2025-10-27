export const useCustomerService = (options = {}) => {
	const config = useRuntimeConfig();
	const { businessKey: defaultBusinessKey } = useBusiness();

	const businessKey = options.businessKey || defaultBusinessKey;

	const apiCall = async (endpoint, data = {}, method = "POST") => {
		try {
			const response = await $fetch(`/api/customer-service/${endpoint}`, {
				method,
				body:
					method !== "GET" ? { ...data, _businessKey: businessKey } : undefined,
				query:
					method === "GET" ? { ...data, _businessKey: businessKey } : undefined,
			});

			return response;
		} catch (error) {
			console.error("Customer Service API Error:", error);
			throw createError({
				statusCode: error.status || 500,
				statusMessage: error.data?.message || "Customer Service request failed",
			});
		}
	};

	// Profile methods
	const getProfile = (cell) => apiCall("profile", { cell });

	const createProfile = (cell, firstName, surname, gender) =>
		apiCall("profile/create", { cell, first_name: firstName, surname, gender });

	const createMinimalProfile = (cell, email) =>
		apiCall("profile/create-minimal", { cell, email });

	const updateProfile = (cell, firstName, surname, gender, dob, primaryEmail) =>
		apiCall("profile/update", {
			cell,
			first_name: firstName,
			surname,
			gender,
			date_of_birth: dob,
			primary_email: primaryEmail,
		});

	const checkEmail = (email) => apiCall("profile/check-email", { email });

	const trackLogin = (cell) =>
		apiCall("login-tracking", { cell, time: Math.floor(Date.now() / 1000) });

	return {
		// Direct API access
		apiCall,

		// Profile methods
		getProfile,
		createProfile,
		createMinimalProfile,
		updateProfile,
		checkEmail,
		trackLogin,
	};
};
