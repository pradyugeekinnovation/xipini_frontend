import { PayButton } from '../../components/Operations';
import { useStore } from '../../context/StoreContext';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { formatINR } from '../../utils/formatters';

export function OrderConfirmationPage() {
  const { state } = useLocation();
  const {orders}=useStore();
  const order=orders.find(o=>o.id===state?.order?.id)||state?.order;

  return (
    <PageTransition pageTitle="Order Confirmed">
      <div className="max-w-3xl mx-auto px-4 store-section">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-gold p-8 md:p-12 text-center space-y-6 shadow-luxury"
        >
          <CheckCircle2 className="w-14 h-14 text-emerald-800 mx-auto" />
          <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
            Thank You for Choosing xipini
          </p>
          <h1 className="font-display text-3xl md:text-4xl text-burgundy">
            {order?'Your Heirloom Order is Placed':'Order History'}
          </h1>
          <PayButton order={order}/>
          {order ? (
            <div className="bg-beige/60 border border-champagne p-5 text-left space-y-2 text-sm max-w-lg mx-auto">
              <div className="flex justify-between">
                <span className="text-muted">Order Reference</span>
                <span className="font-semibold text-burgundy">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Payment Status</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Total Amount</span>
                <span className="font-semibold">{formatINR(order.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Delivery City</span>
                <span>
                  {order.shippingAddress.city}, {order.shippingAddress.state}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-secondary">
              Check your dashboard for the latest status.
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <Link
              to="/account/dashboard?tab=delivery"
              className="inline-flex items-center gap-2 px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
            >
              <Package className="w-4 h-4" />
              <span>Track Order in Dashboard</span>
            </Link>
            <Link
              to="/collections/general"
              className="inline-flex items-center gap-2 px-6 py-3 border border-burgundy text-burgundy text-xs uppercase tracking-widest"
            >
              <span>Continue Exploring</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
