/**
 * Converts numbers into Indian Currency Words (Lakhs, Crores, Thousands)
 * Example: 45200 -> "Rupees Forty Five Thousand Two Hundred Only"
 */
export function numberToWords(amount) {
  if (amount === null || amount === undefined || isNaN(amount) || amount === 0) {
    return 'Rupees Zero Only';
  }

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];

  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  function convertTwoDigits(num) {
    if (num < 20) return ones[num];
    const unit = num % 10;
    const ten = Math.floor(num / 10);
    return tens[ten] + (unit ? ' ' + ones[unit] : '');
  }

  function convertThreeDigits(num) {
    const hundred = Math.floor(num / 100);
    const rest = num % 100;
    let res = '';
    if (hundred > 0) {
      res += ones[hundred] + ' Hundred';
      if (rest > 0) res += ' ';
    }
    if (rest > 0) {
      res += convertTwoDigits(rest);
    }
    return res;
  }

  let whole = Math.floor(Math.abs(amount));
  const decimal = Math.round((Math.abs(amount) - whole) * 100);

  let words = '';

  const crore = Math.floor(whole / 10000000);
  whole %= 10000000;

  const lakh = Math.floor(whole / 100000);
  whole %= 100000;

  const thousand = Math.floor(whole / 1000);
  whole %= 1000;

  const remainder = whole;

  if (crore > 0) {
    words += convertTwoDigits(crore) + ' Crore ';
  }
  if (lakh > 0) {
    words += convertTwoDigits(lakh) + ' Lakh ';
  }
  if (thousand > 0) {
    words += convertTwoDigits(thousand) + ' Thousand ';
  }
  if (remainder > 0) {
    words += convertThreeDigits(remainder) + ' ';
  }

  words = words.trim();
  if (!words) words = 'Zero';

  let result = 'Rupees ' + words;
  if (decimal > 0) {
    result += ' and ' + convertTwoDigits(decimal) + ' Paise';
  }
  result += ' Only';

  return result;
}

export function formatINR(val) {
  if (val === null || val === undefined || isNaN(val)) return '₹0.00';
  return '₹' + Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
