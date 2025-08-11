# TODO:

- [x] fix_dashboard_infinite_loop: Perbaiki error "Maximum update depth exceeded" di DashboardAntrian.tsx dengan menggunakan useMemo untuk statsData dan mengoptimalkan useEffect (priority: High)
- [x] optimize_statsdata_calculation: Gunakan useMemo untuk statsData agar tidak dihitung ulang setiap render (priority: High)
- [x] fix_lastupdate_useeffect: Optimasi useEffect untuk lastUpdate agar hanya update saat data benar-benar berubah dari API/WebSocket (priority: High)
