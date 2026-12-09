import { Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeftOnRectangleIcon,
    Bars3Icon,
    ChartBarIcon,
    ClipboardDocumentListIcon,
    CurrencyDollarIcon,
    HomeIcon,
    TrophyIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";

const navigation = [
    { name: "Dashboard", href: "/owner/dashboard", icon: HomeIcon },
    { name: "Kinerja Staf", href: "/owner/kinerja-staf", icon: TrophyIcon },
    {
        name: "Transaksi",
        href: "/owner/transaksi",
        icon: ClipboardDocumentListIcon,
    },
    {
        name: "Laporan Pendapatan",
        href: "/owner/laporan/pendapatan",
        icon: CurrencyDollarIcon,
    },
    {
        name: "Laporan Barang",
        href: "/owner/laporan/barang",
        icon: ChartBarIcon,
    },
    {
        name: "Aktivitas",
        href: "/owner/aktivitas",
        icon: ClipboardDocumentListIcon,
    },
];

export default function OwnerLayout({ children, title }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const currentPath = usePage().url.split("?")[0].replace(/\/+$/, "");

    const isActive = (href) =>
        currentPath === href || currentPath.startsWith(`${href}/`);

    const logout = () => router.post("/logout");

    const renderNavigation = (mobile = false) =>
        navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
                <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => mobile && setIsSidebarOpen(false)}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                        active
                            ? "bg-[#C5A059] text-[#0A192F]"
                            : "text-white/70 hover:text-white hover:bg-white/10"
                    }`}
                >
                    <Icon
                        className="mr-3 h-5 w-5"
                        style={{ color: active ? "#0A192F" : "#C5A059" }}
                    />
                    {item.name}
                </Link>
            );
        });

    return (
        <div className="min-h-screen bg-gray-50">
            <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
                <div className="flex flex-col flex-1 bg-[#0A192F] shadow-xl">
                    <div className="flex items-center h-16 px-5 border-b border-[#C5A059]/20">
                        <img
                            src="/images/logo-boesafashion.jpg"
                            alt="BOESA FASHION"
                            className="w-8 h-8 rounded-lg object-cover mr-3"
                        />
                        <span className="text-white font-bold tracking-wide">
                            BOESA <span className="text-[#C5A059]">OWNER</span>
                        </span>
                    </div>
                    <nav className="flex-1 px-3 py-5 space-y-1">
                        {renderNavigation()}
                    </nav>
                    <button
                        type="button"
                        onClick={logout}
                        className="flex items-center px-4 py-3 mx-3 mb-4 text-sm font-medium rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                    >
                        <ArrowLeftOnRectangleIcon className="mr-3 h-5 w-5 text-[#C5A059]" />
                        Logout
                    </button>
                </div>
            </aside>

            <div className="md:hidden fixed top-0 inset-x-0 z-50 bg-[#0A192F] shadow-md">
                <div className="flex items-center justify-between h-16 px-4">
                    <span className="text-white font-bold tracking-wide">
                        BOESA <span className="text-[#C5A059]">OWNER</span>
                    </span>
                    <button
                        type="button"
                        aria-label={isSidebarOpen ? "Tutup menu" : "Buka menu"}
                        onClick={() => setIsSidebarOpen((open) => !open)}
                        className="p-2 text-white/80 rounded-lg hover:bg-white/10"
                    >
                        {isSidebarOpen ? (
                            <XMarkIcon className="w-6 h-6" />
                        ) : (
                            <Bars3Icon className="w-6 h-6" />
                        )}
                    </button>
                </div>
            </div>

            {isSidebarOpen && (
                <div className="md:hidden fixed inset-0 z-40 pt-16 bg-[#0A192F]">
                    <nav className="px-4 py-4 space-y-1">
                        {renderNavigation(true)}
                        <button
                            type="button"
                            onClick={logout}
                            className="flex items-center w-full px-4 py-3 mt-4 border-t border-[#C5A059]/20 text-sm font-medium text-white/70 hover:text-white"
                        >
                            <ArrowLeftOnRectangleIcon className="mr-3 h-5 w-5 text-[#C5A059]" />
                            Logout
                        </button>
                    </nav>
                </div>
            )}

            <main className="md:pl-64 pt-16 md:pt-0">
                <header className="bg-white border-b border-gray-200 px-4 py-5 sm:px-6 md:px-8">
                    <h1 className="text-2xl font-semibold text-gray-800">
                        {title}
                    </h1>
                    <div className="w-16 h-0.5 bg-[#C5A059] rounded-full mt-2" />
                </header>
                <div className="p-4 sm:p-6 md:p-8">{children}</div>
            </main>
        </div>
    );
}
