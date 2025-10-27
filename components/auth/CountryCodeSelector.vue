<template>
	<div class="country-code-selector">
		<select
			:value="modelValue"
			@input="$emit('update:modelValue', $event.target.value)"
			:disabled="disabled"
			:class="{ compact }"
		>
			<option value="+27">🇿🇦 +27</option>
			<option value="+1">🇺🇸 +1</option>
			<option value="+44">🇬🇧 +44</option>
			<option value="+33">🇫🇷 +33</option>
			<option value="+49">🇩🇪 +49</option>
			<option value="+39">🇮🇹 +39</option>
			<option value="+34">🇪🇸 +34</option>
			<option value="+81">🇯🇵 +81</option>
			<option value="+86">🇨🇳 +86</option>
			<option value="+91">🇮🇳 +91</option>
			<option value="+61">🇦🇺 +61</option>
			<option value="+55">🇧🇷 +55</option>
			<option value="+52">🇲🇽 +52</option>
		</select>
	</div>
</template>

<script setup>
defineProps({
	modelValue: {
		type: String,
		default: "+27",
	},
	disabled: {
		type: Boolean,
		default: false,
	},
	compact: {
		type: Boolean,
		default: false,
	},
});

defineEmits(["update:modelValue"]);
</script>

<style scoped>
.country-code-selector select {
	padding: 8px 12px;
	border: 1px solid #ddd;
	border-radius: 4px;
	background: white;
	font-size: 14px;
	min-width: 100px;
}

.country-code-selector select.compact {
	min-width: 80px;
	padding: 8px;
}

.country-code-selector select:disabled {
	background: #f5f5f5;
	cursor: not-allowed;
}
</style>
