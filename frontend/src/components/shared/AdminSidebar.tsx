import { LucideIcon } from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  isActive?: boolean;
}

interface AdminSidebarProps {
  title: string;
  items: SidebarItem[];
}

export function AdminSidebar({ title, items }: AdminSidebarProps) {
  return (
    <aside className="admin-sidebar w-64 bg-white border-r min-h-screen">
      <div className="admin-sidebar-container p-6">
        {/* Sidebar Header */}
        <div className="admin-sidebar-header mb-8">
          <h2 className="admin-sidebar-title">{title}</h2>
        </div>

        {/* Sidebar Navigation */}
        <nav className="admin-sidebar-nav">
          <ul className="admin-sidebar-list space-y-2">
            {items.map((item) => (
              <li key={item.id} className="admin-sidebar-item">
                <button
                  onClick={item.onClick}
                  className={`admin-sidebar-button w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    item.isActive
                      ? 'admin-sidebar-button-active bg-blue-100 text-blue-700'
                      : 'admin-sidebar-button-inactive hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="admin-sidebar-icon w-5 h-5" />
                  <span className="admin-sidebar-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
