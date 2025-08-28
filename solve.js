const fs = require('fs');
const bigInt = require('big-integer');

function parseBigInt(valueStr, base) {
    const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = bigInt.zero;
    const bigBase = bigInt(base);

    for (const char of valueStr) {
        const digitValue = alphabet.indexOf(char.toLowerCase());
        if (digitValue === -1 || digitValue >= base) {
            throw new Error(`Invalid character '${char}' for base ${base}`);
        }
        result = result.multiply(bigBase).add(digitValue);
    }
    return result;
}

function solve() {
    const data = JSON.parse(fs.readFileSync('testcase.json', 'utf8'));
    const { k } = data.keys;
    const points = [];

    for (let i = 1; points.length < k; i++) {
        const key = i.toString();
        if (data[key]) {
            const root = data[key];
            const x = bigInt(i);
            const base = parseInt(root.base, 10);
            const y = parseBigInt(root.value, base);
            points.push({ x, y });
        }
    }

    let secretC = bigInt.zero;

    for (let j = 0; j < k; j++) {
        const xj = points[j].x;
        const yj = points[j].y;

        let numerator = bigInt.one;
        let denominator = bigInt.one;

        for (let m = 0; m < k; m++) {
            if (m !== j) {
                const xm = points[m].x;
                numerator = numerator.multiply(xm.negate());
                denominator = denominator.multiply(xj.subtract(xm));
            }
        }

        const term = yj.multiply(numerator);
        const { quotient, remainder } = term.divmod(denominator);

        if (!remainder.isZero()) {
            console.error("Error: Non-integer division encountered during interpolation.");
            return;
        }

        secretC = secretC.add(quotient);
    }

    console.log("The secret C is:", secretC.toString());
}

solve();