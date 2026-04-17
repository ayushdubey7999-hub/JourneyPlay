import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PartnerPayment {
  id: string;
  partnerId: string;
  amount: number;
  revenueShare: number; // percentage
  period: string; // "2026-04"
  status: "pending" | "processed" | "failed";
  invoiceId: string;
  dueDate: string;
  paidDate: string | null;
}

export interface TopUpRevenue {
  id: string;
  amount: number;
  currency: string;
  timestamp: string;
  transactionId: string;
  status: "completed" | "failed";
}

export interface TicketRevenue {
  id: string;
  ticketId: string;
  amount: number;
  currency: string;
  partnerId: string;
  timestamp: string;
  status: "confirmed" | "refunded";
}

export interface BillingMetrics {
  totalRevenueToday: number;
  totalRevenueThisMonth: number;
  totalRevenueAllTime: number;
  averageTicketPrice: number;
  topUpConversionValue: number;
  totalPayableToPartners: number;
  outstandingPayments: number;
}

export interface BillingState {
  metrics: BillingMetrics;
  partnerPayments: PartnerPayment[];
  topUpRevenue: TopUpRevenue[];
  ticketRevenue: TicketRevenue[];
  selectedPaymentId: string | null;
  loading: boolean;
  error: string | null;
  paymentFilter: "all" | "pending" | "processed" | "failed";
}

const initialState: BillingState = {
  metrics: {
    totalRevenueToday: 245000,
    totalRevenueThisMonth: 2850000,
    totalRevenueAllTime: 8920000,
    averageTicketPrice: 1200,
    topUpConversionValue: 425000,
    totalPayableToPartners: 1285000,
    outstandingPayments: 185000
  },
  partnerPayments: [
    {
      id: "payment-1",
      partnerId: "partner-1",
      amount: 450000,
      revenueShare: 25,
      period: "2026-03",
      status: "processed",
      invoiceId: "INV-2026-0301",
      dueDate: "2026-04-05",
      paidDate: "2026-04-03"
    },
    {
      id: "payment-2",
      partnerId: "partner-2",
      amount: 380000,
      revenueShare: 20,
      period: "2026-03",
      status: "processed",
      invoiceId: "INV-2026-0302",
      dueDate: "2026-04-05",
      paidDate: "2026-04-04"
    },
    {
      id: "payment-3",
      partnerId: "partner-1",
      amount: 485000,
      revenueShare: 25,
      period: "2026-04",
      status: "pending",
      invoiceId: "INV-2026-0401",
      dueDate: "2026-05-05",
      paidDate: null
    }
  ],
  topUpRevenue: [
    {
      id: "topup-rev-1",
      amount: 49,
      currency: "INR",
      timestamp: "2026-04-16T15:00:00Z",
      transactionId: "TXN-20260416-001",
      status: "completed"
    },
    {
      id: "topup-rev-2",
      amount: 29,
      currency: "INR",
      timestamp: "2026-04-16T14:30:00Z",
      transactionId: "TXN-20260416-002",
      status: "completed"
    },
    {
      id: "topup-rev-3",
      amount: 59,
      currency: "INR",
      timestamp: "2026-04-16T13:45:00Z",
      transactionId: "TXN-20260416-003",
      status: "completed"
    }
  ],
  ticketRevenue: [
    {
      id: "ticket-rev-1",
      ticketId: "ticket-001",
      amount: 1500,
      currency: "INR",
      partnerId: "partner-1",
      timestamp: "2026-04-16T10:00:00Z",
      status: "confirmed"
    },
    {
      id: "ticket-rev-2",
      ticketId: "ticket-002",
      amount: 2000,
      currency: "INR",
      partnerId: "partner-2",
      timestamp: "2026-04-16T09:30:00Z",
      status: "confirmed"
    }
  ],
  selectedPaymentId: null,
  loading: false,
  error: null,
  paymentFilter: "all"
};

const billingSlice = createSlice({
  name: "billing",
  initialState,
  reducers: {
    setBillingMetrics: (state, action: PayloadAction<BillingMetrics>) => {
      state.metrics = action.payload;
    },
    addPartnerPayment: (state, action: PayloadAction<PartnerPayment>) => {
      state.partnerPayments.push(action.payload);
    },
    updatePartnerPayment: (state, action: PayloadAction<PartnerPayment>) => {
      const index = state.partnerPayments.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.partnerPayments[index] = action.payload;
      }
    },
    updatePaymentStatus: (state, action: PayloadAction<{ id: string; status: PartnerPayment["status"] }>) => {
      const payment = state.partnerPayments.find((p) => p.id === action.payload.id);
      if (payment) {
        payment.status = action.payload.status;
        if (action.payload.status === "processed") {
          payment.paidDate = new Date().toISOString();
        }
      }
    },
    selectPayment: (state, action: PayloadAction<string | null>) => {
      state.selectedPaymentId = action.payload;
    },
    addTopUpRevenue: (state, action: PayloadAction<TopUpRevenue>) => {
      state.topUpRevenue.push(action.payload);
      if (action.payload.status === "completed") {
        state.metrics.topUpConversionValue += action.payload.amount;
      }
    },
    addTicketRevenue: (state, action: PayloadAction<TicketRevenue>) => {
      state.ticketRevenue.push(action.payload);
      if (action.payload.status === "confirmed") {
        state.metrics.totalRevenueToday += action.payload.amount;
      }
    },
    setPaymentFilter: (state, action: PayloadAction<BillingState["paymentFilter"]>) => {
      state.paymentFilter = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    }
  }
});

export const {
  setBillingMetrics,
  addPartnerPayment,
  updatePartnerPayment,
  updatePaymentStatus,
  selectPayment,
  addTopUpRevenue,
  addTicketRevenue,
  setPaymentFilter,
  setLoading,
  setError
} = billingSlice.actions;

export const selectBillingState = (state: { billing: BillingState }) => state.billing;
export const selectBillingMetrics = (state: { billing: BillingState }) => state.billing.metrics;
export const selectPartnerPayments = (state: { billing: BillingState }) => {
  const { partnerPayments, paymentFilter } = state.billing;
  if (paymentFilter === "all") return partnerPayments;
  return partnerPayments.filter((p) => p.status === paymentFilter);
};
export const selectTopUpRevenue = (state: { billing: BillingState }) => state.billing.topUpRevenue;
export const selectTicketRevenue = (state: { billing: BillingState }) => state.billing.ticketRevenue;

export default billingSlice.reducer;
