<!-- <template>
	<div class="auth-form">
		<div class="card">
			<ValidationErrors :errors="validationErrors" />

			<PhoneInputCard
				v-model:phone="phone"
				v-model:country-code="countryCode"
				v-model:international-email="internationalEmail"
				:business="business"
				:loading="loading"
				@generate-otp="handleGenerateOTP"
			/>

			<PinInputCard
				v-if="otpSent"
				v-model:pin="pin"
				:phone="phone"
				:country-code="countryCode"
				:send-to-email="sendToEmail"
				:business="business"
				:loading="validating"
				@validate="handleValidateOTP"
			/>

			<ActionButtons
				v-if="otpSent"
				:business="business"
				@resend="handleResendOTP"
				@reset="handleReset"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
const props = defineProps<{
	business: string;
	businessName: string;
	next?: string;
}>();

const { generateOTP, validateOTP, checkRegistration } = useAuth();
const { formatPhoneNumber } = useCountry();

const phone = ref("");
const countryCode = ref("+27");
const pin = ref("");
const internationalEmail = ref("");
const sendToEmail = ref(false);
const otpSent = ref(false);
const loading = ref(false);
const validating = ref(false);
const validationErrors = ref([]);

const handleGenerateOTP = async (sendViaEmail = false) => {
	loading.value = true;
	validationErrors.value = [];

	try {
		const formattedPhone = formatPhoneNumber(phone.value, countryCode.value);

		await generateOTP({
			cell: formattedPhone,
			sendPinToEmail: sendViaEmail,
			countryCode: countryCode.value,
			internationalEmail: internationalEmail.value,
		});

		otpSent.value = true;
		sendToEmail.value = sendViaEmail;
	} catch (error) {
		if (error.status === 422) {
			validationErrors.value = error.data.errors;
		}
	} finally {
		loading.value = false;
	}
};

const handleValidateOTP = async () => {
	validating.value = true;

	try {
		await validateOTP({
			cell: formatPhoneNumber(phone.value, countryCode.value),
			pin: pin.value,
			next: props.next,
			countryCode: countryCode.value,
		});

		// Redirect handled in composable
		await navigateTo(props.next || "/dashboard");
	} catch (error) {
		if (error.status === 422) {
			validationErrors.value = error.data.errors;
		}
	} finally {
		validating.value = false;
	}
};
</script> -->
