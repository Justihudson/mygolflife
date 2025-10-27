// composables/useBusiness.ts
export const useBusiness = () => {
	const config = useRuntimeConfig();
	const route = useRoute();

	const currentBusiness = computed(() => {
		const hostname = process.client
			? window.location.hostname
			: route.headers?.host;
		return (
			config.public.businesses[hostname] ||
			config.public.businesses["mycyclelife.co.za"]
		);
	});

	return {
		business: currentBusiness.value.business,
		businessName: currentBusiness.value.businessName,
		businessKey: currentBusiness.value.businessKey,
	};
};
