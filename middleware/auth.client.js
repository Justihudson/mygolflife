export default defineNuxtPlugin(async () => {
	const { user } = useAuth();

	// Restore session from server
	const { data } = await $fetch("/api/session");
	if (data?.user) {
		user.value = data.user;
	}
});
