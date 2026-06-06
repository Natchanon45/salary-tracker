// บันทึกการตั้งค่าเงินเดือนประจำ
function saveSettings() {
    const baseSalary = parseFloat(document.getElementById('baseSalary').value) || 0;
    const ssoRate = parseFloat(document.getElementById('ssoRate').value) || 0;
    const taxValue = parseFloat(document.getElementById('taxValue').value) || 0;
    const taxType = document.getElementById('taxType').value;

    Storage.saveSettings({ baseSalary, ssoRate, taxValue, taxType });
    PaymentManager.processPayments();
    UIManager.render();
    alert('บันทึกการตั้งค่าเรียบร้อยแล้ว!');
}

// ลงบันทึกประวัติการจ่ายเงินของบริษัท
function addPaymentRecord() {
    const date = document.getElementById('paymentDate').value;
    const amount = parseFloat(document.getElementById('paymentAmount').value) || 0;

    if (!date || amount <= 0) {
        alert('กรุณากรอกวันที่ และจำนวนเงินที่ถูกต้อง');
        return;
    }

    const payments = Storage.getPayments();
    payments.push({
        id: 'pay_' + Date.now(),
        date: date,
        amount: amount
    });

    Storage.savePayments(payments);
    PaymentManager.processPayments();
    UIManager.render();

    // ล้างช่องฟอร์มหลังบันทึกเสร็จ
    document.getElementById('paymentAmount').value = '';
}

// ลบรายการจ่ายเงินที่คีย์ผิดบางรายการ
function deletePayment(id) {
    if (confirm('คุณต้องการลบรายการรับเงินนี้ใช่หรือไม่?')) {
        let payments = Storage.getPayments();
        payments = payments.filter(p => p.id !== id);
        Storage.savePayments(payments);
        PaymentManager.processPayments();
        UIManager.render();
    }
}

// ล้างข้อมูลการชำระและรายการทั้งหมด
function clearAllData() {
    if (confirm('⚠️ คุณแน่ใจไหมว่าต้องการล้างประวัติการรับเงิน ยอดค้าง และประวัติทั้งหมดออกไป? ข้อมูลจะถูกรีเซ็ตใหม่ทั้งหมด')) {
        Storage.clearAll();
        PaymentManager.processPayments();
        UIManager.render();
    }
}

// จำลองการเพิ่มเดือนใหม่ (สำหรับใช้เทสระบบ)
function simulateNewMonth() {
    const months = Storage.getMonthsData();
    // ดึงเดือนล่าสุดที่มีในระบบมาคำนวณเพื่อบวกไปอีก 1 เดือน
    months.sort((a, b) => a.monthKey.localeCompare(b.monthKey));
    const lastMonthKey = months[months.length - 1].monthKey;
    const [year, month] = lastMonthKey.split('-').map(Number);
    
    const nextDate = new Date(year, month, 1); // บวก 1 เดือนอัตโนมัติ
    const nextKey = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
    
    months.push({ monthKey: nextKey, netSalary: 0, owed: 0 });
    Storage.saveMonthsData(months);
    PaymentManager.processPayments();
    UIManager.render();
}

// --- ลงทะเบียน Service Worker และ เช็คเวอร์ชันเพื่ออัปเดตปุ่มเดียว ---
let newWorker;
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').then(reg => {
        reg.addEventListener('updatefound', () => {
            newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // แสดงปุ่มอัปเดตเมื่อมีเวอร์ชันใหม่เข้ามา
                    document.getElementById('btnUpdateApp').classList.remove('d-none');
                }
            });
        });
    });
}

function updateApp() {
    if (newWorker) {
        newWorker.postMessage('SKIP_WAITING');
        newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'activated') {
                window.location.reload();
            }
        });
    } else {
        // Fallback กรณีเปิดแคชซ้อนทั่วไป ให้ล้างแคชเดิมแล้วโหลดใหม่
        caches.keys().then(names => {
            for (let name of names) caches.delete(name);
        }).then(() => {
            window.location.reload();
        });
    }
}

// บูตแอปพลิเคชันขึ้นมาทำงานครั้งแรก
window.addEventListener('DOMContentLoaded', () => {
    // ตั้งค่าปฏิทินช่องจ่ายเงินเป็นวันปัจจุบันเริ่มต้น
    document.getElementById('paymentDate').valueAsDate = new Date();
    
    ThemeManager.init();
    PaymentManager.processPayments();
    UIManager.render();
});

// ฟังก์ชันสำหรับกดสลับหน้าผ่าน Bottom Tab
function switchTab(tabId, title, element) {
    // 1. ซ่อนทุกหน้าจอ
    document.querySelectorAll('.app-view').forEach(view => {
        view.classList.add('d-none');
    });
    
    // 2. แสดงหน้าจอที่เรากดเลือก
    document.getElementById(`view-${tabId}`).classList.remove('d-none');
    
    // 3. เปลี่ยนหัวข้อเรื่องที่แถบ Navbar ด้านบน
    document.getElementById('pageTitle').innerText = title;
    
    // 4. เปลี่ยนสีปุ่มเมนูบาร์ล่างให้อะเลิร์ทสีเขียวตัวเดียว
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');

    // เลื่อนหน้าจอกลับไปด้านบนสุดทุกครั้งที่เปลี่ยนหน้า (User Experience ที่ดี)
    window.scrollTo(0, 0);
}