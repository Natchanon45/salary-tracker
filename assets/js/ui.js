const UIManager = {
    render() {
        const settings = Storage.getSettings();
        const calc = Calculator.calculate(settings.baseSalary, settings.ssoRate, settings.taxValue, settings.taxType);

        // 1. อัปเดตข้อมูลกล่องข้อความ Input
        document.getElementById('baseSalary').value = settings.baseSalary || '';
        document.getElementById('ssoRate').value = settings.ssoRate;
        document.getElementById('taxValue').value = settings.taxValue || '';
        document.getElementById('taxType').value = settings.taxType;

        // 2. แสดงยอดตามสัญญาต่อเดือน
        document.getElementById('lblBaseSalary').innerText = calc.baseSalary.toLocaleString('th-TH', { minimumFractionDigits: 2 });
        document.getElementById('lblSSO').innerText = calc.sso.toLocaleString('th-TH', { minimumFractionDigits: 2 });
        document.getElementById('lblTax').innerText = calc.tax.toLocaleString('th-TH', { minimumFractionDigits: 2 });
        document.getElementById('lblNetSalary').innerText = calc.netSalary.toLocaleString('th-TH', { minimumFractionDigits: 2 });

        // 3. แสดงตารางยอดค้างแต่ละเดือน
        const months = Storage.getMonthsData().sort((a, b) => b.monthKey.localeCompare(a.monthKey)); // แสดงจากเดือนใหม่ไปเก่าในตารางเพื่อความง่าย
        const owedTableBody = document.getElementById('owedTableBody');
        owedTableBody.innerHTML = '';

        let totalOwedSum = 0;
        months.forEach(m => {
            totalOwedSum += m.owed;
            const row = `<tr>
                <td><strong>${UIManager.formatMonth(m.monthKey)}</strong></td>
                <td class="text-end">${m.netSalary.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                <td class="text-end text-danger fw-bold">${m.owed.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
            </tr>`;
            owedTableBody.innerHTML += row;
        });

        // แสดงยอดค้างรวม
        document.getElementById('totalOwed').innerText = totalOwedSum.toLocaleString('th-TH', { minimumFractionDigits: 2 });

        // 4. แสดงประวัติรับเงิน
        const payments = Storage.getPayments().sort((a, b) => new Date(b.date) - new Date(a.date)); // ล่าสุดขึ้นก่อน
        const historyTableBody = document.getElementById('historyTableBody');
        historyTableBody.innerHTML = '';

        // แก้ไขโค้ดส่วนวาดตารางประวัติในไฟล์ assets/js/ui.js
        payments.forEach(p => {
            const row = `<tr>
                <td>${UIManager.formatDate(p.date)}</td>
                <td class="text-end text-success fw-bold">+${p.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-link text-danger p-0 d-inline-flex align-items-center gap-1 text-decoration-none" onclick="deletePayment('${p.id}')">
                        <i class="fa-regular fa-trash-can"></i> ลบ
                    </button>
                </td>
            </tr>`;
            historyTableBody.innerHTML += row;
        });
    },
    formatMonth(monthKey) {
        const [year, month] = monthKey.split('-');
        const date = new Date(year, parseInt(month) - 1, 1);
        return date.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
    },
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
};