export const useAuth = () => {
	const user = useState("auth.user", () => null);
	const isLoggedIn = computed(() => !!user.value);

	const generateOTP = async (payload) => {
		return await $fetch("/api/otp/generate", {
			method: "POST",
			body: payload,
		});
	};

	const validateOTP = async (payload) => {
		const response = await $fetch("/api/otp/validate", {
			method: "POST",
			body: payload,
		});

		if (response?.user) {
			user.value = response.user;
		}

		return response;
	};

	const logout = async () => {
		await $fetch("/api/logout");
		user.value = null;
		await navigateTo("/");
	};

	const checkRegistration = async (cell, countryCode, email) => {
		return await $fetch("/api/check-user-registration", {
			method: "POST",
			body: { cell, countryCode, email },
		});
	};

	return {
		user: readonly(user),
		isLoggedIn,
		generateOTP,
		validateOTP,
		logout,
		checkRegistration,
	};
};
