import { CategoryPricing } from './CategoryPricing';
import { useCatalog } from '../../hooks/useCatalog';
import { ProductEditor } from '../../components/catalog/ProductEditor';
import { CatalogOptions, ProductReview, optionLabels } from '../../components/catalog/CatalogAdmin';
import { DesignBrief } from '../customise/DesignBrief';
import { DesignerReview, useDesignerManagement } from './DesignerReview';
import {Market,marketLinks} from '../../components/Market'
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CheckSquare,
  Package,
  FolderTree,
  Layers,
  ShoppingCart,
  UserCheck,
  Sparkles,
  CalendarHeart,
  Boxes,
  TicketPercent,
  MessageSquareQuote,
  MonitorPlay,
  Bell,
  BarChart3,
  Settings,
  Download,
  Star,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { FormInput } from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const {


    orders,
    customers,
    coupons,
    reviews,
    customRequests,
    weddingConsultations,
    cms,
    setCms,publishCms,publishSettings,privateAppointments,updateAppointment,
    settings,
    setSettings,
    analyticsMonthlyRevenue,


    moveParcel,

    addCoupon,
    toggleCoupon,
    moderateReview,
    updateCustomRequest,
    updateWeddingConsultation,
  } = useStore();
  const { getByRole, unreadCount, markAllRead } = useNotifications();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');

  // Modals & local filters
  const [applyDesTab, setApplyDesTab] = useState('Pending');
  const [desFilter, setDesFilter] = useState('All');
  const [desSearch, setDesSearch] = useState('');
  const directory = useDesignerManagement(tab);
  const { designers } = directory;
  const [reviewingDesigner, setReviewingDesigner] = useState(null);

  const [approvalTab, setApprovalTab] = useState('Submitted');
  const [reviewingDesign, setReviewingDesign] = useState(null);
  const catalog = useCatalog('admin');
  const { products } = catalog;
  const [house, setHouse] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [newCpn, setNewCpn] = useState({
    code: '',
    type: 'percent',
    value: 10,
    minOrder: 10000,
    expiry: '2027-06-30',
    usageLimit: 100,
  });

  const pendingDesignersCount = designers.filter((d) => d.status === 'Pending').length;
  const pendingDesignsCount = products.filter((p) =>
    ['Submitted', 'Under Review'].includes(p.approvalStatus)
  ).length;
  const lowStockProducts = products.filter((p) => p.stock <= 3);
  const activeOrders=orders.filter(o=>o.status!=='Cancelled');
  const totalRevenue=activeOrders.flatMap(o=>o.groups).reduce((sum,g)=>sum+(g.stage==='Cancelled'?0:g.total/100),0);
  const adminNotifs = getByRole('admin');

  const navItems = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    ...marketLinks('admin'),
    { key: 'apply-designers', label: 'Designer Applications', icon: UserPlus, badge: pendingDesignersCount },
    { key: 'designers', label: 'Designers', icon: Users },
    { key: 'approvals', label: 'Design Approvals', icon: CheckSquare, badge: pendingDesignsCount },
    { key: 'products', label: 'Products', icon: Package },
    { key: 'pricing', label: 'Category Pricing', icon: TicketPercent },
    ...Object.entries(optionLabels).map(([key,label])=>({key,label,icon:key==='categories'?FolderTree:Layers})),
    { key: 'orders', label: 'Orders', icon: ShoppingCart },
    { key: 'customers', label: 'Customers', icon: UserCheck },
    { key: 'custom', label: 'Custom Requests', icon: Sparkles },
    { key: 'wedding', label: 'Consultations', icon: CalendarHeart },
    { key: 'inventory', label: 'Inventory', icon: Boxes, badge: lowStockProducts.length },
    { key: 'coupons', label: 'Coupons & Discounts', icon: TicketPercent },
    { key: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
    { key: 'cms', label: 'Banners & Homepage', icon: MonitorPlay },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount('admin') },
    { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const openDesignerReview = setReviewingDesigner;

  const openDesignReview = setReviewingDesign;
  const exportCsvReport = () => {
    const rows = [
      ['Order ID', 'Customer', 'Date', 'Status', 'Total INR'],
      ...orders.map((o) => [o.id, o.customerName, o.createdAt, o.status, o.total]),
    ];
    const cell=value=>{
      const text=String(value??'');
      const safe=/^\s*[=+@-]/.test(text)?"'"+text:text;
      return '"'+safe.replaceAll('"','""')+'"';
    };
    const csv=rows.map(r=>r.map(cell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'xipini-revenue-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV report exported');
  };

  const filteredDesigners = useMemo(() => {
    const q = desSearch.trim().toLowerCase();
    return designers.filter((d) => {
      if (desFilter !== 'All' && d.status !== desFilter) return false;
      if (
        q &&
        !d.labelName.toLowerCase().includes(q) &&
        !d.name.toLowerCase().includes(q) &&
        !d.email.toLowerCase().includes(q) &&
        !d.city.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [designers, desFilter, desSearch]);

  const queueDesigns = useMemo(
    () => products.filter((p) => p.approvalStatus === approvalTab),
    [products, approvalTab]
  );

  return (
    <DashboardShell
      roleTitle="Admin Control Centre"
      userName={user?.name || 'Curator Admin'}
      userSubtitle={user?.email}
      navItems={navItems}
      activeTab={tab}
      onTabChange={next=>{setTab(next); catalog.refresh();}}
      unreadCount={unreadCount('admin')}
      onNotificationClick={() => setTab('notifications')}
      accentDark
      onLogout={async () => {
        if (!await logout()) return;
        navigate('/');
      }}
    >
      {catalog.error && <p role="alert">Catalog unavailable. <button onClick={catalog.refresh}>Retry</button></p>}
      <Market tab={tab} role="admin" id="admin" directory={designers} />
      {tab==='pricing' && <CategoryPricing catalog={catalog} />}
      {['apply-designers','designers'].includes(tab) && (
        <div className="flex flex-wrap justify-between gap-3 items-center mb-5 text-sm text-burgundy">
          {directory.error ? <p role="alert">{directory.error}</p> :
            <p role="status">{directory.loading ? 'Loading designers...' : designers.length + ' registered designers'}</p>}
          <button type="button" className="underline" disabled={directory.loading || directory.saving}
            onClick={directory.reload}>Refresh list</button>
        </div>
      )}
      {tab === 'overview' && directory.error && <p role="alert">Designer list unavailable. {directory.error}</p>}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Gross Order Value" value={formatINR(totalRevenue)} subtitle={`${activeOrders.length} active orders`} icon={ShoppingCart} />
            <StatCard title="Designers" value={designers.length} subtitle={`${pendingDesignersCount} pending application`} icon={Users} />
            <StatCard title="Design Approvals" value={pendingDesignsCount} subtitle="Awaiting curator review" icon={CheckSquare} />
            <StatCard title="Low Stock Alerts" value={lowStockProducts.length} subtitle="<= 3 units remaining" icon={Boxes} />
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-champagne p-6">
              <h3 className="font-display text-lg text-burgundy mb-4">Monthly order value after refunds (INR)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsMonthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8D7B7" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Bar dataKey="revenue" fill="#651D32" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-champagne p-6 space-y-4">
              <h3 className="font-display text-lg text-burgundy">Approved designers</h3>
              <div className="space-y-3">
                {designers
                  .filter((d) => d.status === 'Approved')
                  .slice(0, 4)
                  .map((d) => (
                    <div key={d.id} className="flex items-center justify-between text-sm border-b border-champagne/50 pb-2">
                      <div>
                        <p className="font-medium text-burgundy">{d.labelName}</p>
                        <p className="text-xs text-muted">{d.city} • {d.commissionRate}% fee</p>
                      </div>
                      <StatusBadge status={d.status} />
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white border border-champagne p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg text-burgundy">Recent Orders</h3>
                <button type="button" onClick={() => setTab('orders')} className="text-xs text-burgundy underline">
                  Manage All
                </button>
              </div>
              {orders.slice(0, 4).map((o) => (
                <div key={o.id} className="flex items-center justify-between text-xs border-b border-champagne/50 pb-2.5">
                  <div>
                    <p className="font-semibold text-burgundy">#{o.id} — {o.customerName}</p>
                    <p className="text-muted">{o.createdAt} • {formatINR(o.total)}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
              ))}
            </div>

            <div className="bg-white border border-champagne p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg text-burgundy">Low Stock Alerts</h3>
                <button type="button" onClick={() => setTab('inventory')} className="text-xs text-burgundy underline">
                  Adjust Stock
                </button>
              </div>
              {lowStockProducts.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs border-b border-champagne/50 pb-2.5">
                  <div>
                    <p className="font-semibold text-burgundy">{p.name}</p>
                    <p className="text-muted">{p.designerName}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2A. APPLY DESIGNER LIST (APPLICATIONS QUEUE) */}
      {tab === 'apply-designers' && !directory.loading && !directory.error && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-burgundy">Designer Applications</h2>
              <p className="text-xs text-muted mt-0.5">
                Review incoming designer applications, inspect portfolios, set commission %, and approve or reject.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Pending', 'Rejected', 'Approved', 'Suspended', 'All'].map((st) => {
                const count =
                  st === 'All'
                    ? designers.length
                    : designers.filter((d) => d.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setApplyDesTab(st)}
                    className={`px-3.5 py-2 text-xs border ${
                      applyDesTab === st
                        ? 'bg-burgundy text-ivory border-burgundy'
                        : 'bg-white text-charcoal border-champagne'
                    }`}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {(() => {
            const list =
              applyDesTab === 'All'
                ? designers
                : designers.filter((d) => d.status === applyDesTab);
            if (!list.length) {
              return (
                <div className="bg-white border border-champagne p-10 text-center text-sm text-muted">
                  No designer applications in "{applyDesTab}" status.
                </div>
              );
            }
            return (
              <div className="grid md:grid-cols-2 gap-5">
                {list.map((des) => (
                  <div key={des.id} className="bg-white border border-champagne p-5 space-y-4">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 shrink-0 flex items-center justify-center bg-ivory text-2xl text-burgundy border border-champagne font-display">
                        {des.labelName.slice(0,1)}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={des.status} />
                          <span className="text-[11px] text-muted">
                            Applied {des.joinedDate}
                          </span>
                        </div>
                        <h3 className="font-display text-lg text-burgundy truncate">
                          {des.labelName}
                        </h3>
                        <p className="text-xs text-secondary">
                          Applicant: <strong>{des.name}</strong> • {des.city} ({des.yearsExperience} yrs exp.)
                        </p>
                        <p className="text-xs text-muted truncate">
                          {des.email} • {des.phone}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-charcoal line-clamp-2">{des.bio}</p>

                    <div className="text-xs bg-beige/60 border border-champagne/70 px-3 py-2 flex flex-wrap justify-between gap-2">
                      <span>Specialisation: <strong>{des.specialisation}</strong></span>
                      <span>Commission: <strong>{des.commissionRate}%</strong></span>
                    </div>

                    {des.rejectionNote && (
                      <p className="text-xs bg-rose-50 border border-rose-200 p-2.5 text-rose-900">
                        <strong>Review note:</strong> {des.rejectionNote}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-champagne/60">

                      <button
                        type="button"
                        onClick={() => openDesignerReview(des)}
                        className="px-4 py-2 border border-burgundy text-burgundy text-xs uppercase tracking-widest hover:bg-beige transition-colors"
                      >
                        Review & Decide
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* 2. DESIGNERS */}
      {tab === 'designers' && !directory.loading && !directory.error && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Approved', 'Rejected', 'Suspended'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDesFilter(st)}
                  className={`px-3.5 py-1.5 text-xs border ${
                    desFilter === st
                      ? 'bg-burgundy text-ivory border-burgundy'
                      : 'bg-white text-charcoal border-champagne'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={desSearch}
              onChange={(e) => setDesSearch(e.target.value)}
              placeholder="Search name, email or city..."
              className="border border-champagne bg-white px-3 py-1.5 text-sm"
            />
          </div>

          <div className="bg-white border border-champagne overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-beige/60 border-b border-champagne text-xs uppercase">
                <tr>
                  <th className="p-3.5">Atelier / Designer</th>
                  <th className="p-3.5">City</th>
                  <th className="p-3.5">Commission</th>
                  <th className="p-3.5">Featured</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {!filteredDesigners.length && <tr><td colSpan={6} className="p-5 text-muted">No matching designers.</td></tr>}
                {filteredDesigners.map((des) => (
                  <tr key={des.id}>
                    <td className="p-3.5">
                      <p className="font-medium text-burgundy">{des.labelName}</p>
                      <p className="text-xs text-muted">{des.name} • {des.email}</p>
                    </td>
                    <td className="p-3.5">{des.city}</td>
                    <td className="p-3.5">
                      {des.commissionRate}%
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        disabled={des.status !== 'Approved' || directory.saving}
                        aria-pressed={des.featured}
                        onClick={() => directory.update(des, { action: 'feature', featured: !des.featured })}
                        className={`p-1.5 border ${
                          des.featured ? 'bg-gold/25 border-gold text-burgundy' : 'border-champagne text-muted'
                        }`}
                        title="Toggle Featured Designer"
                      >
                        <Star className={`w-4 h-4 ${des.featured ? 'fill-gold text-gold' : ''}`} />
                      </button>
                    </td>
                    <td className="p-3.5"><StatusBadge status={des.status} /></td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => openDesignerReview(des)}
                        className="px-3 py-1.5 bg-burgundy text-ivory text-xs uppercase tracking-wider"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DESIGN APPROVALS */}
      {tab === 'approvals' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {['Submitted', 'Under Review', 'Approved', 'Changes Requested', 'Rejected'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setApprovalTab(st)}
                className={`px-3.5 py-2 text-xs border ${
                  approvalTab === st
                    ? 'bg-burgundy text-ivory border-burgundy'
                    : 'bg-white text-charcoal border-champagne'
                }`}
              >
                {st} ({products.filter((p) => p.approvalStatus === st).length})
              </button>
            ))}
          </div>

          {queueDesigns.length === 0 ? (
            <div className="bg-white border border-champagne p-10 text-center text-sm text-muted">
              No designs in "{approvalTab}" status.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {queueDesigns.map((p) => (
                <div key={p.id} className="bg-white border border-champagne p-4 space-y-3">
                  <div className="flex gap-3">
                    <img src={p.images[0]} alt={p.name} className="w-20 h-24 object-cover border border-champagne" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <StatusBadge status={p.approvalStatus} />
                      <h4 className="font-display text-base text-burgundy truncate">{p.name}</h4>
                      <p className="text-xs text-muted">{p.designerName}</p>
                      <p className="text-xs font-semibold">
                        {formatINR(p.price)} • {p.collection}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openDesignReview(p)}
                    className="w-full py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
                  >
                    Inspect & Decide
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl text-burgundy">All Catalogue Products ({products.length})</h2>
            <button
              type="button"
              onClick={() => setHouse({})}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              <Plus className="w-4 h-4" /> Add House Product
            </button>
          </div>
          <div className="bg-white border border-champagne overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-beige/60 border-b border-champagne text-xs uppercase">
                <tr>
                  <th className="p-3">Design</th>
                  <th className="p-3">Designer</th>
                  <th className="p-3">Collection</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/50">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-medium text-burgundy">{p.name}</td>
                    <td className="p-3 text-xs">{p.designerName}</td>
                    <td className="p-3 text-xs">{p.collection}</td>
                    <td className="p-3">{formatINR(p.price)}</td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3"><StatusBadge status={p.approvalStatus} /></td>
                    <td className="p-3">
                      <div className="flex gap-3 items-center">
                      {p.designerId === 'house' && <button className="underline" onClick={()=>setHouse(p)}>Edit</button>}
                      <button className="underline" onClick={()=>openDesignReview(p)}>Review</button>
                      <button
                        type="button"
                        aria-label="Archive product" onClick={() => catalog.archive(p)}
                        className="text-rose-700 hover:underline text-xs"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {Object.hasOwn(optionLabels,tab) && <CatalogOptions key={tab} group={tab} catalog={catalog} />}
      {/* 7. ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Orders Management ({orders.length})</h2>
          {orders.map((ord) => (
            <div key={ord.id} className="bg-white border border-champagne p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-lg text-burgundy">Order #{ord.id}</p>
                <p className="text-xs text-muted">
                  {ord.customerName} ({ord.shippingAddress.city}) • {ord.createdAt} • {formatINR(ord.total)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="space-y-2 text-sm">
                  {ord.groups.map(group=><div key={group.id} className="flex flex-wrap gap-2 items-center">
                    <span>{group.name} - {group.stage}</span>
                    {group.actions.includes("QC passed")&&<button className="underline" onClick={()=>setTab("inspection")}>Open inspection</button>}
                    {group.actions.filter(stage=>stage!=="QC passed").map(stage=><button type="button" key={stage}
                      className="border border-champagne px-3 py-2 text-burgundy hover:bg-ivory"
                      onClick={()=>moveParcel(ord.id,group,stage)}>{stage==='Cancelled'?'Cancel parcel':stage}</button>)}
                  </div>)}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(ord)}
                  className="px-3 py-1.5 border border-burgundy text-burgundy text-xs uppercase tracking-wider"
                >
                  Invoice / Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 8. CUSTOMERS */}
      {tab === 'customers' && (
        <div className="bg-white border border-champagne overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-beige/60 border-b border-champagne text-xs uppercase">
              <tr>
                <th className="p-3.5">Patron</th>
                <th className="p-3.5">City</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Lifetime Spend</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne/50">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5">
                    <p className="font-medium text-burgundy">{c.name}</p>
                    <p className="text-xs text-muted">{c.email} • {c.phone}</p>
                  </td>
                  <td className="p-3.5">{c.city}</td>
                  <td className="p-3.5">{c.ordersCount}</td>
                  <td className="p-3.5 font-semibold">{formatINR(c.totalSpent)}</td>
                  <td className="p-3.5"><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 9. CUSTOMISATION REQUESTS */}
      {tab === 'custom' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Customisation Requests ({customRequests.length})</h2>
          {customRequests.map((req) => (
            <div key={req.id} className="bg-white border border-champagne p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="font-display text-lg text-burgundy">{req.id} — {req.customerName}</p>
                  {req.kind === 'brief' ? <DesignBrief request={req} showContact /> : (
                  <p className="text-xs text-muted">
                    {req.fabric} • {req.colourName} • {req.sadorBorder} • Est. {formatINR(req.estimatedPrice)}
                  </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    disabled={req.status==="Ordered"} value={req.assignedDesignerId || ''}
                    onChange={(e) => {
                      const d = designers.find((x) => x.id === e.target.value);
                      updateCustomRequest(req.id, {
                        assignedDesignerId: e.target.value,
                        assignedDesignerName: d?.labelName || '',
                      });
                    }}
                    className="border border-champagne px-2.5 py-1.5 text-xs bg-white"
                  >
                    <option value="">Assign Designer</option>
                    {designers.filter((d) => d.status === 'Approved').map((d) => (
                      <option key={d.id} value={d.id}>{d.labelName}</option>
                    ))}
                  </select>
                  <select
                    disabled={req.status==="Ordered"} value={req.status}
                    onChange={(e) => updateCustomRequest(req.id, { status: e.target.value })}
                    className="border border-champagne px-2.5 py-1.5 text-xs bg-white"
                  >
                    {req.status==="Ordered"&&<option>Ordered</option>}<option>Submitted</option>
                    <option>In Progress</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                  </select>
                </div>
              </div>
              {req.kind !== 'brief' && req.instructions && <p className="text-xs text-charcoal">{req.instructions}</p>}
            </div>
          ))}
        </div>
      )}

      {/* 10. WEDDING CONSULTATIONS */}
      {tab === 'wedding' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Wedding Consultations ({weddingConsultations.length})</h2>
          {privateAppointments.map(a=><article key={a.id} className="bg-white border border-champagne p-5 space-y-2">
            <h3>Private appointment - {a.name} - {a.preferredDate}</h3>
            <p>{a.email} / {a.phone}</p><p>{a.notes}</p>
            <select className="p-2 border" aria-label="Appointment status" value={a.status} onChange={e=>updateAppointment(a.id,e.target.value)}>
              {['Requested','Consultation Scheduled','In Progress','Delivered','Cancelled'].map(v=><option key={v}>{v}</option>)}
            </select></article>)}
          {weddingConsultations.map((w) => (
            <div key={w.id} className="bg-white border border-champagne p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="font-display text-lg text-burgundy">{w.id} — {w.name}</p>
                  <p className="text-xs text-muted">
                    {w.email} / {w.phone} - Wedding Date: {w.weddingDate} • {w.preferredFabric} • Budget: {w.budget}
                  </p>
                </div>
                <select
                  value={w.status}
                  onChange={(e) => updateWeddingConsultation(w.id, { status: e.target.value })}
                  className="border border-champagne px-3 py-1.5 text-xs bg-white"
                >
                  <option>Requested</option>
                  <option>Consultation Scheduled</option>
                  <option>In Progress</option>
                  <option>Delivered</option>
                </select>
              </div>
              <p className="text-xs text-charcoal">{w.requirements}</p>
            </div>
          ))}
        </div>
      )}

      {/* 11. INVENTORY */}
      {tab === 'inventory' && (
        <div className="bg-white border border-champagne overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-beige/60 border-b border-champagne text-xs uppercase">
              <tr>
                <th className="p-3.5">SKU / Product</th>
                <th className="p-3.5">Designer</th>
                <th className="p-3.5">Current Stock</th>
                <th className="p-3.5">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-champagne/50">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5">
                    <p className="font-medium text-burgundy">{p.name}</p>
                    <p className="text-xs text-muted">{p.sku}</p>
                  </td>
                  <td className="p-3.5 text-xs">{p.designerName}</td>
                  <td className="p-3.5">
                    <span className={`font-semibold ${p.stock <= 2 ? 'text-rose-700' : 'text-emerald-800'}`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="p-3.5 space-x-2">
                    <button
                      type="button"
                      onClick={() => catalog.stock(p, p.stock + (-1))}
                      className="px-2.5 py-1 border border-champagne hover:bg-beige"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => catalog.stock(p, p.stock + (1))}
                      className="px-2.5 py-1 border border-champagne hover:bg-beige"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => catalog.stock(p, p.stock + (5))}
                      className="px-2.5 py-1 border border-burgundy text-burgundy text-xs"
                    >
                      +5
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 12. COUPONS */}
      {tab === 'coupons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl text-burgundy">Active Coupons</h2>
            {coupons.map((cp) => (
              <div key={cp.id} className="bg-white border border-champagne p-4 flex items-center justify-between">
                <div>
                  <p className="font-display text-lg text-burgundy">{cp.code}</p>
                  <p className="text-xs text-muted">
                    {cp.type === 'percent' ? `${cp.value}% off` : formatINR(cp.value)} • Min {formatINR(cp.minOrder)} • Used {cp.usedCount}/{cp.usageLimit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCoupon(cp.id)}
                  className={`px-3 py-1 text-xs border ${
                    cp.active ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {cp.active ? 'Active' : 'Inactive'}
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if(!await addCoupon({ ...newCpn, code: newCpn.code.toUpperCase() }))return;
              setNewCpn({ ...newCpn, code: '' });
            }}
            className="lg:col-span-5 bg-white border border-champagne p-5 space-y-3 h-fit"
          >
            <h3 className="font-display text-lg text-burgundy">Create Coupon</h3>
            <FormInput label="Coupon Code" required value={newCpn.code} onChange={(e) => setNewCpn({ ...newCpn, code: e.target.value })} placeholder="ASSAM20" />
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Type" as="select" value={newCpn.type} onChange={(e) => setNewCpn({ ...newCpn, type: e.target.value })}>
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (INR)</option>
              </FormInput>
              <FormInput label="Value" type="number" value={newCpn.value} onChange={(e) => setNewCpn({ ...newCpn, value: Number(e.target.value) })} />
            </div>
            <FormInput label="Expires on (India)" type="date" required value={newCpn.expiry} onChange={e=>setNewCpn({...newCpn,expiry:e.target.value})}/>
            <FormInput label="Total uses" type="number" min="1" value={newCpn.usageLimit} onChange={e=>setNewCpn({...newCpn,usageLimit:Number(e.target.value)})}/>
            <FormInput label="Uses per customer" type="number" min="1" value={newCpn.perUser??1} onChange={e=>setNewCpn({...newCpn,perUser:Number(e.target.value)})}/>
            <FormInput label="Minimum Order (INR)" type="number" value={newCpn.minOrder} onChange={(e) => setNewCpn({ ...newCpn, minOrder: Number(e.target.value) })} />
            <button type="submit" className="w-full py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest">
              Create Coupon
            </button>
          </form>
        </div>
      )}

      {/* 13. REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Reviews Moderation ({reviews.length})</h2>
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-champagne p-5 flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-burgundy">{r.productName}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-xs text-charcoal">"{r.comment}"</p>
                <p className="text-[11px] text-muted">{r.customerName} ({r.city}) • {r.rating} ★</p>
              </div>
              <div className="flex gap-2 text-xs">
                <button type="button" onClick={() => moderateReview(r.id, 'Approved')} className="px-3 py-1.5 bg-emerald-700 text-white">
                  Approve
                </button>
                <button type="button" onClick={() => moderateReview(r.id, 'Hidden')} className="px-3 py-1.5 border border-champagne">
                  Hide
                </button>
                <button type="button" onClick={() => moderateReview(r.id, 'Delete')} className="px-3 py-1.5 text-rose-700 border border-rose-200">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 14. BANNERS & HOMEPAGE CMS */}
      {tab === 'cms' && (
        <div className="bg-white border border-champagne p-6 max-w-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Homepage & Banners CMS</h2>
            <Link to="/" className="text-xs text-burgundy underline">Preview Live Storefront →</Link>
          </div>
          <FormInput
            label="Hero Heading"
            value={cms.heroHeading}
            onChange={(e) => setCms({ ...cms, heroHeading: e.target.value })}
          />
          <FormInput
            label="Hero Subtitle"
            as="textarea"
            rows={2}
            value={cms.heroSubtitle}
            onChange={(e) => setCms({ ...cms, heroSubtitle: e.target.value })}
          />
          <FormInput
            label="Wedding Section Heading"
            value={cms.weddingHeading}
            onChange={(e) => setCms({ ...cms, weddingHeading: e.target.value })}
          />
          <FormInput
            label="Newsletter Heading"
            value={cms.newsletterHeading}
            onChange={(e) => setCms({ ...cms, newsletterHeading: e.target.value })}
          />
          <button
            type="button"
            onClick={publishCms}
            className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
          >
            Publish Live Changes
          </button>
        </div>
      )}

      {/* 15. NOTIFICATIONS */}
      {tab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl text-burgundy">Operations Alerts</h2>
            <button type="button" onClick={() => markAllRead('admin')} className="text-xs text-burgundy underline">
              Mark all read
            </button>
          </div>
          {adminNotifs.map((n) => (
            <div key={n.id} className={`border p-4 ${n.read ? 'bg-white border-champagne' : 'bg-beige/70 border-gold'}`}>
              <div className="flex justify-between">
                <p className="font-semibold text-sm text-burgundy">{n.title}</p>
                <span className="text-xs text-muted">{n.time}</span>
              </div>
              <p className="text-xs text-secondary mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* 16. REPORTS & ANALYTICS */}
      {tab === 'reports' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Performance Reports</h2>
            <button
              type="button"
              onClick={exportCsvReport}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
          <div className="bg-white border border-champagne p-6">
            <h3 className="font-display text-lg text-burgundy mb-4">Order Volume Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analyticsMonthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8D7B7" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#C6A15B" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 17. SETTINGS */}
      {tab === 'settings' && (
        <div className="bg-white border border-champagne p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Platform & Marketplace Settings</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Store Name"
              value={settings.storeName}
              onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
            />
            <FormInput
              label="Default Designer Commission (%)"
              type="number"
              value={settings.defaultCommissionRate}
              onChange={(e) => setSettings({ ...settings, defaultCommissionRate: Number(e.target.value) })}
            />
            <FormInput
              label="Included shipping per parcel (INR)"
              type="number"
              value={settings.allowance??50}
              onChange={(e) => setSettings({ ...settings, allowance: Number(e.target.value) })}
            />
            <FormInput
              label="GST Display"
              value={settings.gstDisplay}
              onChange={(e) => setSettings({ ...settings, gstDisplay: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={publishSettings}
            className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
          >
            Save Settings
          </button>
        </div>
      )}

      {reviewingDesigner && (
        <DesignerReview designer={reviewingDesigner} saving={directory.saving}
          close={() => setReviewingDesigner(null)} update={directory.update} />
      )}
      {reviewingDesign && <ProductReview product={reviewingDesign} catalog={catalog} close={()=>setReviewingDesign(null)} />}
      <Modal isOpen={Boolean(house)} onClose={()=>setHouse(null)} title={house?.id?'Edit House Product':'Add House Product'} maxWidth="max-w-4xl">
        {house && <ProductEditor product={house.id ? house : null} catalog={catalog} onDone={()=>setHouse(null)}/>}
      </Modal>
      {/* MODAL: ORDER INVOICE PREVIEW */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Invoice Preview — #${selectedOrder?.id}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="border-b border-champagne pb-3">
              <p className="font-semibold text-burgundy">{selectedOrder.customerName}</p>
              <p className="text-xs text-secondary">
                {selectedOrder.shippingAddress.line1}, {selectedOrder.shippingAddress.city},{' '}
                {selectedOrder.shippingAddress.state} – {selectedOrder.shippingAddress.pincode}
              </p>
            </div>
            {selectedOrder.items.map((it, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span>{it.name} (x{it.qty}) — {it.designerName}</span>
                <span className="font-semibold">{formatINR(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="border-t border-champagne pt-3 flex justify-between font-semibold text-burgundy">
              <span>Order total ({selectedOrder.paymentMethod})</span>
              <span>{formatINR(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}
