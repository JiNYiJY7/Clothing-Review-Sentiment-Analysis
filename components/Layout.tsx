
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Upload, 
  BarChart2, 
  Search, 
  Database, 
  HelpCircle, 
  Shield, 
  Mail,
  Menu,
  X
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const location = useLocation();

  const menuItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Upload Dataset', path: '/upload', icon: Upload },
    { name: 'Dashboard', path: '/dashboard', icon: BarChart2 },
    { name: 'Review Explorer', path: '/reviews', icon: Search },
    { name: 'Dataset Info', path: '/dataset', icon: Database },
    { name: 'Help & Docs', path: '/help', icon: HelpCircle },
    { name: 'Privacy Policy', path: '/privacy', icon: Shield },
    { name: 'Contact Support', path: '/contact', icon: Mail },
  ];

  return (
    <div className="min-h-screen flex text-slate-900">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col fixed h-full z-20`}
      >
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          {isSidebarOpen ? (
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              SemanticSync
            </span>
          ) : (
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">S</div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-100 rounded text-slate-500">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                location.pathname === item.path 
                  ? 'bg-blue-50 text-blue-600' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={22} className={location.pathname === item.path ? 'text-blue-600' : 'text-slate-400'} />
              {isSidebarOpen && <span className="font-medium">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className={`flex items-center ${isSidebarOpen ? 'space-x-3' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-full bg-slate-200"></div>
            {isSidebarOpen && (
              <div>
                <p className="text-sm font-semibold text-slate-700">John DOE</p>
                <p className="text-xs text-slate-400">Admin Mode</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-100 h-16 flex items-center px-8 justify-between">
          <h1 className="text-lg font-semibold text-slate-800">
            {menuItems.find(m => m.path === location.pathname)?.name || 'Application'}
          </h1>
          <div className="flex items-center space-x-4">
             <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-medium text-slate-500">System Ready</div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
