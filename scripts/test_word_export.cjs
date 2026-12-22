const fs = require('fs');

const appCode = fs.readFileSync('app.js', 'utf8');

console.log('1. exportToWordDoc present:', appCode.includes('exportToWordDoc'));
console.log('2. 1-page A4 margins present:', appCode.includes('margin: 16pt 20pt 16pt 20pt;'));
console.log('3. MSO margin resets present:', appCode.includes('mso-margin-top-alt: 0pt !important;'));
console.log('4. 2-column Terms & Conditions present:', appCode.includes('• <b>Scope:</b>'));
console.log('5. Dark Forest theme color #1e4620 present:', appCode.includes('color:#1e4620'));
console.log('6. Compact thumbnail dimensions 26px present:', appCode.includes('width="26" height="26"'));
console.log('7. Official brand logo referenced in Word export:', appCode.includes('harith_brand_logo.png'));
