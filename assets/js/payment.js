const PaymentManager = {
    processPayments() {
        const settings = Storage.getSettings();
        const calc = Calculator.calculate(settings.baseSalary, settings.ssoRate, settings.taxValue, settings.taxType);
        
        // ดึงข้อมูลเดือนทั้งหมดมาล้างยอดค้าง แล้วคำนวณใหม่ตามยอดรับเงินประวัติจริง
        let months = Storage.getMonthsData();
        let payments = Storage.getPayments();

        // ขั้นแรก: ตั้งค่าตั้งต้นให้ทุกเดือนมียอดค้างเท่ากับยอดสุทธิรายเดือนก่อน
        months.forEach(m => {
            m.netSalary = calc.netSalary;
            m.owed = calc.netSalary;
        });

        // ขั้นที่สอง: เอาเงินประวัติทั้งหมดมา "เรียงตามวันที่จ่าย" แล้วมาหักลบทีละก้อน
        // เรียงจากประวัติการรับเงินที่คีย์เข้ามา (เก่าไปใหม่)
        let sortedPayments = [...payments].sort((a, b) => new Date(a.date) - new Date(b.date));

        sortedPayments.forEach(pay => {
            let moneyPool = pay.amount;

            // ค้นหาเดือนที่ยังมี "ยอดค้างจ่าย > 0" ที่ "เก่าที่สุดก่อน" (เรียงตาม monthKey)
            months.sort((a, b) => a.monthKey.localeCompare(b.monthKey));

            for (let i = 0; i < months.length; i++) {
                if (moneyPool <= 0) break;

                if (months[i].owed > 0) {
                    if (moneyPool >= months[i].owed) {
                        moneyPool -= months[i].owed;
                        months[i].owed = 0; // เคลียร์เดือนนี้หมดจด
                    } else {
                        months[i].owed -= moneyPool;
                        moneyPool = 0; // เงินที่จ่ายมาหมดโควต้าแล้ว
                    }
                }
            }
        });

        Storage.saveMonthsData(months);
    }
};