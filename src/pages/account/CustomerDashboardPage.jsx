import { PayButton } from '../../components/Operations';
import { DesignBrief } from '../customise/DesignBrief';
import {Market,marketLinks} from '../../components/Market'
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Package,
  Truck,
  Heart,
  MapPin,
  Sparkles,
  CalendarHeart,
  Bell,
  Lock,
  Trash2,
  Plus,
} from 'lucide-react';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ApprovalTimeline } from '../../components/common/ApprovalTimeline';
import { FormInput } from '../../components/common/FormInput';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useNotifications } from '../../context/NotificationContext';
import { calcDiscountedPrice, formatINR } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function CustomerDashboardPage() {
  const { user, logout, changePassword } = useAuth();
  const {
    customers,
    orders,
    approvedProducts,
    savedCustomDesigns,
    customRequests,
    weddingConsultations,privateAppointments,
    updateCustomerProfile,

    addAddress,
    deleteAddress,
    setDefaultAddress,
  } = useStore();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { getByRole, unreadCount, markAllRead } = useNotifications();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState('overview');
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  const customerProfile = customers.find((c) => c.id === user?.id) || user;
  const myOrders = orders.filter(
    (o) => o.customerId === customerProfile.id || o.customerEmail === customerProfile.email
  );
  const myWishlistProducts = approvedProducts.filter((p) => wishlistIds.includes(p.id));
  const myConsults = weddingConsultations.filter(
    (w) => w.customerId === customerProfile.id || w.email === customerProfile.email
  );
  const myBriefs = customRequests.filter(r => r.kind === 'brief' && r.customerId && r.customerId === user?.id);
  const myCustomDesigns = savedCustomDesigns.filter(
    (cd) => !cd.customerId || cd.customerId === customerProfile.id
  );
  const myNotifications = getByRole('customer');

  const [profileForm, setProfileForm] = useState({
    name: customerProfile.name,
    email: customerProfile.email,
    phone: customerProfile.phone,
    gender: customerProfile.gender || '',
    dob: customerProfile.dob || '',
  });

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => {
    setProfileForm({
      name: customerProfile.name,
      email: customerProfile.email,
      phone: customerProfile.phone,
      gender: customerProfile.gender || '',
      dob: customerProfile.dob || '',
    });
  }, [customerProfile.id, customerProfile.name, customerProfile.email, customerProfile.phone, customerProfile.gender, customerProfile.dob]);

  const [addrForm, setAddrForm] = useState({
    label: '',
    name: customerProfile.name,
    phone: customerProfile.phone,
    line1: '',
    city: '',
    state: 'Assam',
    pincode: '',
    isDefault: false,
  });

  const navItems = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    ...marketLinks('customer'),
    { key: 'profile', label: 'My Profile', icon: User },
    { key: 'orders', label: 'My Orders', icon: Package, badge: myOrders.length },
    { key: 'tracking', label: 'Order Tracking', icon: Truck },
    { key: 'wishlist', label: 'My Wishlist', icon: Heart, badge: myWishlistProducts.length },
    { key: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { key: 'custom', label: 'Custom Designs', icon: Sparkles, badge: myCustomDesigns.length + myBriefs.length },
    { key: 'wedding', label: 'Consultations', icon: CalendarHeart },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount('customer') },
    { key: 'password', label: 'Change Password', icon: Lock },
  ];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if(await updateCustomerProfile(customerProfile.id,profileForm))setProfileForm(prev=>({...prev,current:''}));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if(!await addAddress(customerProfile.id,addrForm))return;
    setAddrForm({ ...addrForm,name:customerProfile.name,phone:customerProfile.phone,id:undefined,isDefault:false,label: '', line1: '', city: '', pincode: '' });
  };

  return (
    <DashboardShell
      roleTitle="Patron Account"
      userName={customerProfile.name}
      userSubtitle={customerProfile.email}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      unreadCount={unreadCount('customer')}
      onNotificationClick={() => setTab('notifications')}
      onLogout={async () => {
        if (!await logout()) return;
        navigate('/');
      }}
    >
      <Market tab={tab} role="customer" id={customerProfile.id}/>
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="bg-burgundy text-ivory p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-gold">Namaskar</p>
              <h2 className="font-display text-2xl md:text-3xl mt-1">
                Welcome back, {customerProfile.name}
              </h2>
              <p className="text-xs text-champagne mt-1">
                Explore your handloom orders, bespoke custom designs, and saved bridal consultations.
              </p>
            </div>
            <Link
              to="/custom-design"
              className="px-5 py-2.5 bg-gold text-charcoal text-xs uppercase tracking-widest font-semibold shrink-0"
            >
              Customise a Sador
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Orders" value={myOrders.length} icon={Package} />
            <StatCard
              title="In Transit / Active"
              value={myOrders.filter((o) => o.status !== 'Delivered').length}
              icon={Truck}
            />
            <StatCard
              title="Delivered"
              value={myOrders.filter((o) => o.status === 'Delivered').length}
              icon={Package}
            />
            <StatCard title="Wishlist Weaves" value={myWishlistProducts.length} icon={Heart} />
          </div>

          {myOrders[0] && (
            <div className="bg-white border border-champagne p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg text-burgundy">
                  Latest Order Tracking — #{myOrders[0].id}
                </h3>
                <StatusBadge status={myOrders[0].status} />
              </div>
              <ApprovalTimeline stages={myOrders[0].timeline} />
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white border border-champagne p-6 max-w-2xl space-y-4">
          <h2 className="font-display text-2xl text-burgundy">My Profile</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            />
            <FormInput
              label="Email"
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            />
            <FormInput
              label="Phone"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
            <FormInput
              label="Gender"
              as="select"
              value={profileForm.gender}
              onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
            >
              <option value="">Select</option><option>Female</option>
              <option>Male</option>
              <option>Prefer not to say</option>
            </FormInput>
            <FormInput
              label="Date of Birth"
              type="date"
              value={profileForm.dob}
              onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
            />
            {(profileForm.phone!==customerProfile.phone||profileForm.email!==customerProfile.email)&&
              <FormInput type="password" label="Current password to change login details" required
                value={profileForm.current||''} onChange={e=>setProfileForm({...profileForm,current:e.target.value})}/>}
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
          >
            Save Profile Changes
          </button>
        </form>
      )}

      {(tab === 'orders' || tab === 'tracking') && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl text-burgundy">
            {tab === 'tracking' ? 'Live Order Tracking' : 'My Orders'}
          </h2>
          {myOrders.map((ord) => (
            <div key={ord.id} className="bg-white border border-champagne p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-champagne/60">
                <div>
                  <p className="font-display text-lg text-burgundy">Order #{ord.id}</p>
                  <p className="text-xs text-muted">
                    Placed on {ord.createdAt} • {ord.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-burgundy">{formatINR(ord.total)}</span>
                  <StatusBadge status={ord.status} />
                </div>
              </div>

              <div className="space-y-2">
                {ord.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-14 object-cover border border-champagne" />
                    <div className="text-xs">
                      <p className="font-medium text-burgundy">{item.name}</p>
                      <p className="text-muted">
                        {item.designerName} • Qty {item.qty} • Stage: {item.designerStage}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <PayButton order={ord}/>
              <ApprovalTimeline stages={ord.timeline} />
            </div>
          ))}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="space-y-5">
          <h2 className="font-display text-2xl text-burgundy">
            Saved Wishlist ({myWishlistProducts.length})
          </h2>
          {myWishlistProducts.length === 0 ? (
            <div className="bg-white border border-champagne p-10 text-center text-sm text-muted">
              No saved weaves yet. Browse our collections to bookmark favourites.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {myWishlistProducts.map((p) => (
                <div key={p.id} className="bg-white border border-champagne p-4 space-y-3">
                  <img src={p.images[0]} alt={p.name} className="w-full h-56 object-cover" />
                  <div>
                    <p className="font-display text-base text-burgundy">{p.name}</p>
                    <p className="text-xs text-muted">{p.designerName}</p>
                    <p className="text-sm font-semibold text-burgundy mt-1">
                      {formatINR(calcDiscountedPrice(p.price, p.discount))}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(p, 1);
                        toggleWishlist(p.id, p.name);
                      }}
                      className="flex-1 py-2 bg-burgundy text-ivory text-xs uppercase tracking-wider"
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id, p.name)}
                      className="px-3 py-2 border border-champagne text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl text-burgundy">Saved Addresses</h2>
            {(customerProfile.addresses || []).map((addr) => (
              <div key={addr.id} className="bg-white border border-champagne p-5 flex justify-between gap-4">
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-burgundy">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[10px] uppercase bg-gold/25 text-burgundy px-2 py-0.5">
                        Default
                      </span>
                    )}
                  </div>
                  <p>{addr.name} • {addr.phone}</p>
                  <p className="text-secondary">
                    {addr.line1}, {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                </div>
                <div className="flex flex-col gap-2 text-xs shrink-0">
                  <button className="text-xs underline" onClick={()=>setAddrForm(addr)}>Edit</button>
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(customerProfile.id, addr.id)}
                      className="text-burgundy underline"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {if(await deleteAddress(customerProfile.id,addr.id)&&addrForm.id===addr.id)setAddrForm({...addrForm,id:undefined,isDefault:false});}}
                    className="text-rose-700 underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="lg:col-span-5 bg-white border border-champagne p-5 space-y-3 h-fit">
            <h3 className="font-display text-lg text-burgundy flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> {addrForm.id?"Edit Address":"Add New Address"}
            </h3>
            <FormInput
              label="Label"
              required
              placeholder="Home / Studio"
              value={addrForm.label}
              onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
            />
            <FormInput label="Recipient" required value={addrForm.name} onChange={e=>setAddrForm({...addrForm,name:e.target.value})}/>
            <FormInput label="Phone" required value={addrForm.phone||''} onChange={e=>setAddrForm({...addrForm,phone:e.target.value})}/>
            <FormInput label="State or union territory" as="select" required value={addrForm.state} onChange={e=>setAddrForm({...addrForm,state:e.target.value})}>
              {(customerProfile.states||['Assam']).map(state=><option key={state}>{state}</option>)}
            </FormInput>
            <label className="block text-sm"><input type="checkbox" checked={addrForm.isDefault} disabled={addrForm.isDefault&&customerProfile.addresses?.some(a=>a.id===addrForm.id&&a.isDefault)} onChange={e=>setAddrForm({...addrForm,isDefault:e.target.checked})}/> Use as default</label>
            <FormInput
              label="Street Address"
              required
              value={addrForm.line1}
              onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="City"
                required
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              />
              <FormInput
                label="PIN Code"
                required
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'custom' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Saved Custom Designs</h2>
            <Link to="/custom-design" className="px-4 py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest">
              + Design New
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {myBriefs.map(r => (
              <article key={r.id} className="bg-white border border-champagne p-5 space-y-3">
                <h3 className="font-display text-lg text-burgundy">{r.id} &middot; {r.status}</h3>
                <DesignBrief request={r} />
              </article>
            ))}
            {myCustomDesigns.map((cd) => (
              <div key={cd.id} className="bg-white border border-champagne p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-6 h-6 border border-charcoal/30 inline-block"
                      style={{ backgroundColor: cd.colour }}
                    />
                    <h3 className="font-display text-lg text-burgundy">{cd.name}</h3>
                  </div>
                  <StatusBadge status={cd.status || 'Saved'} />
                </div>
                <p className="text-xs text-secondary">
                  {cd.fabric} • {cd.colourName} • {cd.mekhelaDesign} • {cd.sadorBorder}
                </p>
                <p className="text-xs text-muted">Motifs: {cd.motifs?.join(', ')}</p>
                <div className="flex items-center justify-between pt-2 border-t border-champagne/60">
                  <span className="font-semibold text-burgundy">{formatINR(cd.estimatedPrice)}</span>
                  <div className="flex gap-2">
                    <Link
                      to="/custom-design"
                      className="px-3 py-1.5 border border-champagne text-xs uppercase tracking-wider"
                    >
                      New design
                    </Link>
                    <button
                      type="button"
                      disabled={cd.status!=="Approved"} onClick={() => addToCart({id: cd.designId,
                            name: cd.name,
                            fabric: cd.fabric,
                            colour: cd.colourName,
                            price: cd.estimatedPrice,
                            discount: 0,
                            images: ['/images/muga-gold-sador.jpg'],
                          },
                          1,
                          cd
                        )
                      }
                      className="px-3 py-1.5 bg-burgundy text-ivory text-xs uppercase tracking-wider"
                    >
                      {cd.status==="Approved"?"Add to Bag":cd.status}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wedding' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Wedding Consultations</h2>
            <Link
              to="/collections/wedding-special#consultation"
              className="px-4 py-2 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              + Book Consultation
            </Link>
          </div>
          {privateAppointments.map(a=><article key={a.id} className="bg-white p-5 border border-champagne">
            <strong>Private appointment - {a.preferredDate}</strong> <StatusBadge status={a.status}/><p>{a.notes}</p></article>)}
          {myConsults.map((w) => (
            <div key={w.id} className="bg-white border border-champagne p-5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg text-burgundy">
                  #{w.id} — {w.preferredFabric} ({w.preferredColour})
                </p>
                <StatusBadge status={w.status} />
              </div>
              <p className="text-xs text-secondary">
                Wedding Date: {w.weddingDate} • Budget: {w.budget} • Atelier: {w.preferredDesignerName}
              </p>
              <p className="text-sm text-charcoal">{w.requirements}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-burgundy">Notifications</h2>
            <button
              type="button"
              onClick={() => markAllRead('customer')}
              className="text-xs text-burgundy underline"
            >
              Mark all read
            </button>
          </div>
          {myNotifications.map((n) => (
            <div
              key={n.id}
              className={`border p-4 ${n.read ? 'bg-white border-champagne' : 'bg-beige/60 border-gold'}`}
            >
              <div className="flex justify-between">
                <p className="font-semibold text-sm text-burgundy">{n.title}</p>
                <span className="text-xs text-muted">{n.time}</span>
              </div>
              <p className="text-xs text-secondary mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'password' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (pwForm.next.length < 8) {
              toast.error('New password must be at least 8 characters');
              return;
            }
            if (pwForm.next !== pwForm.confirm) {
              toast.error('New passwords do not match');
              return;
            }
            const result = await changePassword(pwForm.current, pwForm.next);
            if (!result.ok) return toast.error(result.error);
            toast.success('Password changed. Please sign in again.');
            setPwForm({ current: '', next: '', confirm: '' });
          }}
          className="bg-white border border-champagne p-6 max-w-md space-y-4"
        >
          <h2 className="font-display text-2xl text-burgundy">Change Password</h2>
          <FormInput
            label="Current Password"
            type="password"
            required
            value={pwForm.current}
            onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
          />
          <FormInput
            label="New Password"
            type="password"
            required
            value={pwForm.next}
            onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
          />
          <FormInput
            label="Confirm New Password"
            type="password"
            required
            value={pwForm.confirm}
            onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
          />
          <button type="submit" className="px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest">
            Update Password
          </button>
        </form>
      )}
    </DashboardShell>
  );
}
