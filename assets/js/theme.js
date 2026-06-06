const ThemeManager = {
    init() {
        const select = document.getElementById('themeSelect');
        const savedTheme = localStorage.getItem('app_theme') || 'auto';
        select.value = savedTheme;
        
        this.applyTheme(savedTheme);
        
        select.addEventListener('change', (e) => {
            localStorage.setItem('app_theme', e.target.value);
            this.applyTheme(e.target.value);
        });

        // ตรวจจับระบบเปลี่ยนโหมดแบบ Auto ของ iOS/Android
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (document.getElementById('themeSelect').value === 'auto') {
                this.applyTheme('auto');
            }
        });
    },
    applyTheme(theme) {
        let actualTheme = theme;
        if (theme === 'auto') {
            actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', actualTheme);
    }
};