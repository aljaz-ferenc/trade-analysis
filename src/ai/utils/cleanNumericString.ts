/**
 * Removes points and commas from a number-like string.
 * @param {string} strNumber
 * @returns {string} clean number string
 */
export function cleanNumericString(strNumber: string): string {
	if (!strNumber || strNumber.trim() === "") return "";

	// Remove commas and spaces
	let cleaned = strNumber.replace(/[,\s]/g, "");

	// Handle negative numbers
	const isNegative = cleaned.startsWith("-");
	if (isNegative) {
		cleaned = cleaned.substring(1);
	}

	// Handle leading zeros AND trailing zeros after decimal
	if (cleaned.includes(".")) {
		const [integerPart, decimalPart] = cleaned.split(".");

		// Remove leading zeros from integer part
		const cleanedInteger = integerPart.replace(/^0+(?=\d)/, "") || "0";

		// Remove trailing zeros from decimal part
		const cleanedDecimal = decimalPart.replace(/0+$/, "");

		// If decimal part becomes empty after removing zeros, return just the integer
		if (cleanedDecimal === "") {
			const result = cleanedInteger === "0" ? "0" : cleanedInteger;
			return isNegative ? `-${result}` : result;
		}

		const result = `${cleanedInteger}.${cleanedDecimal}`;
		return isNegative ? `-${result}` : result;
	} else {
		// For integers, remove leading zeros but keep single "0"
		const result = cleaned.replace(/^0+(?=\d)/, "") || "0";
		return isNegative ? `-${result}` : result;
	}
}
