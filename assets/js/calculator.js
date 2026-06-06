const Calculator = {
    calculate(baseSalary, ssoRate, taxValue, taxType) {
        // 1. คำนวณประกันสังคม (ไม่เกิน 17,500 คิดเต็มที่โดนหักไม่เกิน 875 บาท)
        const salaryForSSO = Math.min(baseSalary, 17500);
        let sso = (salaryForSSO * (ssoRate / 100));
        if (sso > 875) sso = 875;
        if (baseSalary === 0) sso = 0;

        // 2. ภาษีหัก ณ ที่จ่าย
        let tax = 0;
        if (taxType === 'percent') {
            tax = baseSalary * (taxValue / 100);
        } else {
            tax = parseFloat(taxValue) || 0;
        }

        // 3. ยอดสุทธิ
        const netSalary = Math.max(0, baseSalary - sso - tax);

        return {
            baseSalary: parseFloat(baseSalary) || 0,
            sso: sso,
            tax: tax,
            netSalary: netSalary
        };
    }
};