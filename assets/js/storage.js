const Storage = {
    getSettings() {
        const defaults = { baseSalary: 0, ssoRate: 5, taxValue: 0, taxType: 'percent' };
        return JSON.parse(localStorage.getItem('salary_settings')) || defaults;
    },
    saveSettings(settings) {
        localStorage.setItem('salary_settings', JSON.stringify(settings));
    },
    getPayments() {
        return JSON.parse(localStorage.getItem('salary_payments')) || [];
    },
    savePayments(payments) {
        localStorage.setItem('salary_payments', JSON.stringify(payments));
    },
    getMonthsData() {
        // หากเปิดแอปครั้งแรก จะจำลองเดือนปัจจุบันและย้อนหลังไว้เป็นตั้งต้น
        let data = JSON.parse(localStorage.getItem('salary_months_data'));
        if (!data || data.length === 0) {
            data = Storage.generateDefaultMonths();
            localStorage.setItem('salary_months_data', JSON.stringify(data));
        }
        return data;
    },
    saveMonthsData(data) {
        localStorage.setItem('salary_months_data', JSON.stringify(data));
    },
    generateDefaultMonths() {
        // สร้างข้อมูลค้างย้อนหลังให้ทดสอบแอป เช่น 4 เดือนย้อนหลัง
        const list = [];
        const now = new Date();
        for (let i = 4; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            list.push({ monthKey: key, netSalary: 0, owed: 0 });
        }
        return list;
    },
    clearAll() {
        localStorage.removeItem('salary_payments');
        localStorage.removeItem('salary_months_data');
        // รีเซ็ตยอดค้างกลับเป็นค่าตั้งต้น
        localStorage.setItem('salary_months_data', JSON.stringify(this.generateDefaultMonths()));
    }
};