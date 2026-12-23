import { useCatalog } from '../../hooks/useCatalog';
import { ProductEditor } from '../../components/catalog/ProductEditor';
import { ReapplyForm } from './ReapplyForm';
import { DesignBrief } from '../customise/DesignBrief';
import {Market,marketLinks} from '../../components/Market'
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  UploadCloud,
  FolderKanban,
  ShoppingBag,
  Wallet,
  Sparkles,
  Star,
  Bell,
  UserCheck,
  Settings,
  Clock,
  AlertTriangle,
  Edit3,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FormInput } from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function DesignerDashboardPage() {
  const { user, logout } = useAuth();
  const {
    designers,
    orders,
    reviews,
    customRequests,

    updateDesignerProfile,
    moveParcel,
  } = useStore();
  const { getByRole, unreadCount, markAllRead } = useNotifications();
  const navigate = useNavigate();

  const designer = { ...designers.find(d => d.id === user.designerId), ...user, id: user.designerId };
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) window.dispatchEvent(new Event('session-changed'));
    };
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, []);
  const [tab, setTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);

  const catalog = useCatalog('designer', user.status === 'Approved');
  const { products } = catalog;

  const [profileForm, setProfileForm] = useState({
    labelName: designer.labelName,
    city: designer.city,
    specialisation: designer.specialisation,
    bio: designer.bio,
    story: designer.story || designer.bio,
    instagram: designer.socialLinks?.instagram || '',
    website: designer.socialLinks?.website || '',
  });

  useEffect(() => {
    setProfileForm({
      labelName: designer.labelName,
      city: designer.city,
      specialisation: designer.specialisation,
      bio: designer.bio,
      story: designer.story || designer.bio,
      instagram: designer.socialLinks?.instagram || '',
      website: designer.socialLinks?.website || '',
    });
  }, [designer.id, designer.labelName, designer.city, designer.specialisation, designer.bio, designer.story, designer.socialLinks]);

  const myProducts = useMemo(
    () => products.filter((p) => p.designerId === designer.id),
    [products, designer.id]
  );

  const myOrders = useMemo(
    () => orders.filter((o) => o.items.some((i) => i.designerId === designer.id)),
    [orders, designer.id]
  );



  const sales=myOrders.filter(o=>o.status!=='Cancelled');
  const chart=Array.from({length:7},(_,i)=>{
    const day=new Date(Date.now()-(6-i)*86400000).toISOString().slice(0,10);
    return {day:day.slice(5),orders:sales.filter(o=>o.createdAt===day).length};
  });
  const myReviews = useMemo(
    () => reviews.filter((r) => r.designerId === designer.id),
    [reviews, designer.id]
  );

  const myCustomReqs = useMemo(
    () => customRequests.filter((c) => c.assignedDesignerId === designer.id),
    [customRequests, designer.id]
  );

  const myNotifs = getByRole('designer');

  // Pending or Rejected Screen (No Upload Access)
  if (designer.status === 'Pending' || designer.status === 'Rejected' || designer.status === 'Suspended') {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6">
        <div className="max-w-xl w-full bg-white border border-champagne p-8 md:p-10 text-center space-y-5 shadow-luxury">
          {designer.status === 'Pending' ? (
            <>
              <Clock className="w-12 h-12 text-amber-600 mx-auto" />
              <StatusBadge status="Pending Review" />
              <h1 className="font-display text-3xl text-burgundy">
                Your Application is Under Review
              </h1>
              <p className="text-sm text-secondary leading-relaxed">
                Namaskar <strong>{designer.name}</strong>! Our textile curation board is reviewing{' '}
                <strong>{designer.labelName}</strong> ({designer.city}). Once approved by the Admin,
                you will unlock full design uploads and storefront visibility.
              </p>
            </>
          ) : (
            <>
              <AlertTriangle className="w-12 h-12 text-rose-700 mx-auto" />
              <StatusBadge status={designer.status} />
              <h1 className="font-display text-3xl text-burgundy">
                Application Status: {designer.status}
              </h1>
              {designer.rejectionNote && (
                <div className="bg-rose-50 border border-rose-200 p-4 text-left text-xs text-rose-900">
                  <strong>Curator Feedback:</strong> {designer.rejectionNote}
                </div>
              )}
              {designer.status === 'Rejected' && <ReapplyForm designer={designer} />}
            </>
          )}

          <div className="pt-4 border-t border-champagne flex justify-center gap-4 text-xs">
            <Link to="/" className="text-burgundy underline">Return to Storefront</Link>
            <button
              type="button"
              onClick={async () => {
                if (!await logout()) return;
                navigate('/designer/login');
              }}
              className="text-muted underline"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    ...marketLinks('designer'),
    { key: 'designs', label: 'My Designs', icon: Layers, badge: myProducts.length },
    { key: 'upload', label: editingProduct ? 'Edit Design' : 'Upload New Design', icon: UploadCloud },
    { key: 'collections', label: 'Collections', icon: FolderKanban },
    { key: 'orders', label: 'Orders', icon: ShoppingBag, badge: myOrders.length },
    { key: 'earnings', label: 'Earnings & Payouts', icon: Wallet },
    { key: 'custom', label: 'Customisation Requests', icon: Sparkles },
    { key: 'reviews', label: 'Reviews', icon: Star },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount('designer') },
    { key: 'profile', label: 'Profile & Brand Page', icon: UserCheck },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const startEdit = product => {setEditingProduct(product); setTab('upload');};

  const filteredDesigns =
    statusFilter === 'All'
      ? myProducts
      : myProducts.filter((p) => p.approvalStatus === statusFilter);

  const approvedCount = myProducts.filter((p) => p.approvalStatus === 'Approved').length;
  const pendingCount = myProducts.filter((p) =>
    ['Submitted', 'Under Review', 'Changes Requested'].includes(p.approvalStatus)
  ).length;
  const rejectedCount = myProducts.filter((p) => p.approvalStatus === 'Rejected').length;

  return (
    <DashboardShell
      roleTitle="Designer Studio"
      userName={designer.labelName}
      userSubtitle={`${designer.city} • Commission ${designer.commissionRate}%`}
      navItems={navItems}
      activeTab={tab}
      onTabChange={next=>{if(next==='upload') setEditingProduct(null); setTab(next); catalog.refresh();}}
      unreadCount={unreadCount('designer')}
      onNotificationClick={() => setTab('notifications')}
      onLogout={async () => {
        if (!await logout()) return;
        navigate('/');
      }}
    >
      {catalog.error && <p role="alert">Catalog unavailable. <button onClick={catalog.refresh}>Retry</button></p>}
      <Market tab={tab} role="designer" id={designer.id} catalog={catalog}/>
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Designs" value={myProducts.length} subtitle={`${approvedCount} Live • ${pendingCount} In Queue`} icon={Layers} />
            <StatCard title="Rejected / Attention" value={rejectedCount} icon={AlertTriangle} />
            <StatCard title="Gross Atelier Sales" value={formatINR(sales.reduce((sum,o)=>sum+o.total,0))} icon={ShoppingBag} />
            <StatCard title="Paid settlements" value={myOrders.flatMap(o=>o.groups).filter(g=>g.paid).length} icon={Wallet} />
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-champagne p-6">
              <h3 className="font-display text-lg text-burgundy mb-4">
                Orders in the last 7 days
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8D7B7" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="orders" stroke="#651D32" fill="#E8D7B7" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-champagne p-6 space-y-4">
              <h3 className="font-display text-lg text-burgundy">Admin Feedback & Notices</h3>
              {myProducts.some((p) => p.adminFeedback) ? (
                myProducts
                  .filter((p) => p.adminFeedback)
                  .map((p) => (
                    <div key={p.id} className="bg-orange-50 border border-orange-200 p-3 text-xs space-y-1">
                      <p className="font-semibold text-orange-900">{p.name}</p>
                      <p className="text-orange-800">{p.adminFeedback}</p>
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="text-burgundy underline font-medium"
                      >
                        Edit & Resubmit →
                      </button>
                    </div>
                  ))
              ) : (
                <p className="text-xs text-muted">All active submissions are in good standing.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'designs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['All', 'Draft', 'Submitted', 'Under Review', 'Approved', 'Changes Requested', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs border ${
                    statusFilter === st
                      ? 'bg-burgundy text-ivory border-burgundy'
                      : 'bg-white text-charcoal border-champagne'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setTab('upload');
              }}
              className="px-4 py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              + Upload Design
            </button>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredDesigns.map((p) => (
              <div key={p.id} className="bg-white border border-champagne p-4 space-y-3">
                <div className="flex gap-3">
                  <img src={p.images[0]} alt={p.name} className="w-20 h-24 object-cover border border-champagne shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <StatusBadge status={p.approvalStatus} />
                    <h4 className="font-display text-base text-burgundy truncate">{p.name}</h4>
                    <p className="text-xs text-muted">{p.fabric} • {p.collection}</p>
                    <p className="text-sm font-semibold">{formatINR(p.price)}</p>
                  </div>
                </div>
                {p.adminFeedback && (
                  <p className="text-xs bg-orange-50 border border-orange-200 p-2 text-orange-900">
                    <strong>Note:</strong> {p.adminFeedback}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-champagne/60 text-xs">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="inline-flex items-center gap-1 text-burgundy hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit / Resubmit
                  </button>
                  {p.approvalStatus === 'Draft' && !p.live && (
                    <button
                      type="button"
                      onClick={() => catalog.archive(p)}
                      className="inline-flex items-center gap-1 text-rose-700 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Draft
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <div className="bg-white border border-champagne p-6 md:p-8 max-w-4xl">
          <ProductEditor key={editingProduct?.id || 'new'} product={editingProduct} catalog={catalog} designer={designer}
            onDone={()=>{setEditingProduct(null);setStatusFilter('All');setTab('designs');}} />
        </div>
      )}

      {tab === 'collections' && (
        <div className="grid sm:grid-cols-2 gap-5">
          {(catalog.options?.collections || []).map(({name:col}) => {
            const count = myProducts.filter((p) => p.collection === col).length;
            return (
              <div key={col} className="bg-white border border-champagne p-6 space-y-2">
                <p className="text-xs uppercase tracking-widest text-gold-dark">{col}</p>
                <h3 className="font-display text-2xl text-burgundy">{count} Designs</h3>
                <p className="text-xs text-secondary">
                  Admin assigns final collection placement upon design approval.
                </p>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Atelier Orders ({myOrders.length})</h2>
          {myOrders.map((ord) => (
            <div key={ord.id} className="bg-white border border-champagne p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-display text-lg text-burgundy">Order #{ord.id}</p>
                  <p className="text-xs text-muted">
                    Patron: {ord.customerName} ({ord.shippingAddress.city}) • {ord.createdAt}
                  </p>
                </div>
                <StatusBadge status={ord.status} />
              </div>
              {ord.items
                .filter((i) => i.designerId === designer.id)
                .map((item, idx) => (
                  <div key={idx} className="flex flex-wrap items-center justify-between gap-3 bg-beige/50 p-3">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-14 object-cover" />
                      <div className="text-xs">
                        <p className="font-semibold text-burgundy">{item.name}</p>
                        <p>Qty: {item.qty} • {formatINR(item.price)}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                  {ord.groups.map(group=><div key={group.id} className="flex flex-wrap gap-2 items-center">
                    <span>{group.name} - {group.stage}</span>
                    {group.actions.map(stage=><button type="button" key={stage}
                      className="border border-champagne px-3 py-2 text-burgundy hover:bg-ivory"
                      onClick={()=>moveParcel(ord.id,group,stage)}>{stage==='Cancelled'?'Cancel parcel':stage}</button>)}
                  </div>)}
                </div>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'earnings' && <Market role="designer" id={designer.id} tab="finance"/>}

      {tab === 'custom' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Customisation Requests</h2>
          {myCustomReqs.length === 0 ? (
            <p className="text-sm text-muted">No custom requests assigned yet.</p>
          ) : (
            myCustomReqs.map((r) => (
              <div key={r.id} className="bg-white border border-champagne p-5 space-y-2">
                <div className="flex justify-between">
                  <p className="font-display text-lg text-burgundy">{r.id} • {r.customerName}</p>
                  <StatusBadge status={r.status} />
                </div>
                {r.kind === 'brief' ? <DesignBrief request={r} showContact /> : <>
                <p className="text-xs text-secondary">{r.fabric} • {r.colourName} • {r.sadorBorder}</p>
                <p className="text-sm">{r.instructions}</p>
                </>}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl text-burgundy">Patron Reviews ({myReviews.length})</h2>
          {myReviews.map((r) => (
            <div key={r.id} className="bg-white border border-champagne p-5 space-y-1">
              <p className="font-semibold text-sm text-burgundy">{r.productName}</p>
              <p className="text-sm text-charcoal">"{r.comment}"</p>
              <p className="text-xs text-muted">{r.customerName} ({r.city})</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl text-burgundy">Atelier Notifications</h2>
            <button type="button" onClick={() => markAllRead('designer')} className="text-xs underline text-burgundy">
              Mark all read
            </button>
          </div>
          {myNotifs.map((n) => (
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

      {tab === 'profile' && (
        <div className="bg-white border border-champagne p-6 max-w-3xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Public Atelier Profile</h2>
            <Link
              to={`/designers/${designer.slug}`}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-burgundy underline"
            >
              <span>Preview Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Label Name"
              value={profileForm.labelName}
              onChange={(e) => setProfileForm({ ...profileForm, labelName: e.target.value })}
            />
            <FormInput
              label="City"
              value={profileForm.city}
              onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
            />
          </div>
          <FormInput
            label="Specialisation"
            value={profileForm.specialisation}
            onChange={(e) => setProfileForm({ ...profileForm, specialisation: e.target.value })}
          />
          <FormInput
            label="Atelier Story"
            as="textarea"
            rows={4}
            value={profileForm.story}
            onChange={(e) => setProfileForm({ ...profileForm, story: e.target.value })}
          />
          <button
            type="button"
            onClick={() => {
              updateDesignerProfile(designer.id, {
                labelName: profileForm.labelName,
                city: profileForm.city,
                specialisation: profileForm.specialisation,
                bio: profileForm.story,
                story: profileForm.story,
              });
            }}
            className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
          >
            Save Brand Profile
          </button>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white border border-champagne p-6 max-w-xl space-y-3 text-sm">
          <h2 className="font-display text-2xl text-burgundy">Atelier Account Settings</h2>
          <p className="text-secondary">Registered Email: {designer.email}</p>
          <p className="text-secondary">Commission Tier: {designer.commissionRate}%</p>
        </div>
      )}
    </DashboardShell>
  );
}
