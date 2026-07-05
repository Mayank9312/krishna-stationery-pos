import { Link, useLocation, useNavigate } from "react-router-dom";

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("isLoggedIn");
    navigate("/login");
  };

  const username = localStorage.getItem("username") || "Admin";

  const menuItems = [
    { path: "/dashboard", icon: "🏠", label: "Dashboard" },
    { path: "/add-product", icon: "➕", label: "Add Product" },
    { path: "/products", icon: "📦", label: "View Products" },
    { path: "/billing", icon: "🛒", label: "Billing" },
    { path: "/stock-in", icon: "📥", label: "Stock In" },
    { path: "/shop-use", icon: "🛠️", label: "Shop Use" },
    { path: "/sales-history", icon: "📋", label: "Sales History" },
    { path: "/reports", icon: "📊", label: "Reports" },
    { path: "/add-customer", icon: "👤", label: "Add Customer" },
    { path: "/customers", icon: "👥", label: "View Customers" },
    { path: "/barcode", icon: "🏷️", label: "Barcode Maker" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans tracking-wide">
      {/* 🚀 STYLISH SIDEBAR: Deep Slate to Indigo Gradient */}
      <div className="w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-indigo-950 text-slate-300 shadow-[4px_0_24px_rgba(0,0,0,0.1)] flex flex-col min-h-screen relative z-10">
        
        {/* Logo Section */}
        <div className="p-8 flex flex-col items-center justify-center relative">
          {/* Subtle glowing background behind logo */}
          <div className="absolute top-10 w-24 h-24 bg-indigo-500 rounded-full blur-2xl opacity-20"></div>
          
          <img 
            src="/logo.png" 
            alt="Krishna Stationery Logo" 
            className="relative w-28 h-28 object-cover rounded-full bg-white p-1 ring-4 ring-indigo-500/30 shadow-2xl mb-4 transition-transform duration-500 hover:scale-105 hover:rotate-3"
            onError={(e) => {
              e.target.onerror = null; 
              e.target.outerHTML = '<h1 class="text-5xl font-extrabold text-center mb-4 drop-shadow-lg">🏪</h1>';
            }}
          />

          <h2 className="text-2xl font-black text-white tracking-wider drop-shadow-md">KRISHNA</h2>
          <p className="text-center text-indigo-300 text-xs font-semibold uppercase tracking-[0.2em] mt-1">
            Stationery
          </p>
        </div>

        {/* Menu Navigation */}
        <div className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 font-medium group
                ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 scale-[1.02]"
                    : "hover:bg-white/10 hover:text-white hover:translate-x-1"
                }`}
              >
                <span className={`text-xl transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`}>
                  {item.icon}
                </span>
                <span className="text-sm tracking-wide">{item.label}</span>
                
                {/* Active Indicator Dot */}
                {isActive && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Modern Glassmorphism Footer */}
        <div className="p-5">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 mb-4 shadow-inner">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                {username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-white text-sm">{username}</p>
                <p className="text-xs text-indigo-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span> Online
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white py-2.5 rounded-xl font-semibold transition-all duration-300 border border-rose-500/20 hover:border-rose-500 hover:shadow-lg hover:shadow-rose-500/30"
            >
              🚪 <span>Logout</span>
            </button>
          </div>
          
          <p className="text-[10px] text-slate-500 text-center uppercase tracking-widest font-semibold">
            V 1.0.0 • Krishna Mgt
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-8 overflow-auto h-screen relative">
        {/* Subtle background decoration for main content */}
        <div className="absolute top-0 left-0 w-full h-64 bg-indigo-600/5 -z-10 rounded-br-[100px]"></div>
        
        {children}
      </div>
    </div>
  );
}

export default Layout;