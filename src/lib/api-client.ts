import type { Booking, ContentItem, Offering, OttSession, Partner, SessionStatus, TravelMode, User } from "@/lib/store";

type ApiErrorPayload = {
  error?: string;
};

type HeadersInput = Record<string, string | undefined>;

function buildHeaders(input: HeadersInput = {}) {
  const headers: Record<string, string> = {
    "content-type": "application/json"
  };

  Object.entries(input).forEach(([key, value]) => {
    if (value) {
      headers[key] = value;
    }
  });

  return headers;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as T & ApiErrorPayload;
  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed with status ${response.status}`);
  }

  return payload;
}

function queryFromParams(params: Record<string, string | number | undefined>) {
  const urlParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== "") {
      urlParams.set(key, String(value));
    }
  });

  const queryString = urlParams.toString();
  return queryString ? `?${queryString}` : "";
}

export const apiClient = {
  auth: {
    async login(body: { email: string; password: string }) {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify(body)
      });

      return parseResponse<{ token: string; user: User }>(response);
    }
  },
  offerings: {
    async list(params: { q?: string; mode?: TravelMode | ""; page?: number; pageSize?: number } = {}) {
      const response = await fetch(`/api/offerings${queryFromParams({ q: params.q, mode: params.mode, page: params.page, pageSize: params.pageSize })}`, {
        method: "GET",
        cache: "no-store"
      });

      return parseResponse<{ offerings: Offering[]; total: number; page: number; pageSize: number }>(response);
    },
    async getById(offeringId: string) {
      const response = await fetch(`/api/offerings/${offeringId}`, { method: "GET", cache: "no-store" });
      return parseResponse<{ offering: Offering }>(response);
    },
    async patch(offeringId: string, body: Partial<Offering>, headers?: HeadersInput) {
      const response = await fetch(`/api/offerings/${offeringId}`, {
        method: "PATCH",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ offering: Offering }>(response);
    },
    async remove(offeringId: string, headers?: HeadersInput) {
      const response = await fetch(`/api/offerings/${offeringId}`, {
        method: "DELETE",
        headers: buildHeaders(headers)
      });

      return parseResponse<{ ok: true }>(response);
    }
  },
  bookings: {
    async list(headers?: HeadersInput, params: { page?: number; pageSize?: number } = {}) {
      const response = await fetch(`/api/bookings${queryFromParams(params)}`, {
        method: "GET",
        headers: buildHeaders(headers),
        cache: "no-store"
      });

      return parseResponse<{ bookings: Booking[]; total: number; page: number; pageSize: number }>(response);
    },
    async create(body: { offeringId: string; travelDate: string; passengers: number; userId?: string }, headers?: HeadersInput) {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ booking: Booking; session: OttSession }>(response);
    },
    async patch(bookingId: string, body: Partial<Booking>, headers?: HeadersInput) {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ booking: Booking }>(response);
    },
    async remove(bookingId: string, headers?: HeadersInput) {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "DELETE",
        headers: buildHeaders(headers)
      });

      return parseResponse<{ ok: true }>(response);
    }
  },
  sessions: {
    async list(headers?: HeadersInput, params: { page?: number; pageSize?: number; status?: SessionStatus } = {}) {
      const response = await fetch(`/api/sessions${queryFromParams(params)}`, {
        method: "GET",
        headers: buildHeaders(headers),
        cache: "no-store"
      });

      return parseResponse<{ sessions: OttSession[]; total: number; page: number; pageSize: number }>(response);
    },
    async extend(sessionId: string, minutes: number, headers?: HeadersInput) {
      const response = await fetch(`/api/sessions/${sessionId}/extend`, {
        method: "POST",
        headers: buildHeaders(headers),
        body: JSON.stringify({ minutes })
      });

      return parseResponse<{ session: OttSession }>(response);
    }
  },
  partners: {
    async list() {
      const response = await fetch("/api/partners", { method: "GET", cache: "no-store" });
      return parseResponse<{ partners: Partner[] }>(response);
    },
    async create(body: { ownerUserId?: string; name?: string; payoutAccount?: string; commissionRate?: number; status?: "active" | "pending" }, headers?: HeadersInput) {
      const response = await fetch("/api/partners", {
        method: "POST",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ partner: Partner }>(response);
    },
    async patch(partnerId: string, body: Partial<Partner>, headers?: HeadersInput) {
      const response = await fetch(`/api/partners/${partnerId}`, {
        method: "PATCH",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ partner: Partner }>(response);
    },
    async remove(partnerId: string, headers?: HeadersInput) {
      const response = await fetch(`/api/partners/${partnerId}`, {
        method: "DELETE",
        headers: buildHeaders(headers)
      });

      return parseResponse<{ ok: true }>(response);
    }
  },
  content: {
    async list(params: { q?: string; partnerId?: string; page?: number; pageSize?: number } = {}) {
      const response = await fetch(`/api/content${queryFromParams({ q: params.q, partnerId: params.partnerId, page: params.page, pageSize: params.pageSize })}`, {
        method: "GET",
        cache: "no-store"
      });

      return parseResponse<{ content: ContentItem[]; total: number; page: number; pageSize: number }>(response);
    },
    async create(body: {
      title: string;
      genre: string;
      type: "movie" | "series" | "sports" | "kids";
      duration: string;
      maturityRating: string;
      description: string;
      partnerId: string;
    }, headers?: HeadersInput) {
      const response = await fetch("/api/content", {
        method: "POST",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ content: ContentItem }>(response);
    },
    async patch(contentId: string, body: Partial<ContentItem>, headers?: HeadersInput) {
      const response = await fetch(`/api/content/${contentId}`, {
        method: "PATCH",
        headers: buildHeaders(headers),
        body: JSON.stringify(body)
      });

      return parseResponse<{ content: ContentItem }>(response);
    },
    async remove(contentId: string, headers?: HeadersInput) {
      const response = await fetch(`/api/content/${contentId}`, {
        method: "DELETE",
        headers: buildHeaders(headers)
      });

      return parseResponse<{ ok: true }>(response);
    }
  },
  admin: {
    async analytics(headers?: HeadersInput) {
      const response = await fetch("/api/admin/analytics", {
        method: "GET",
        headers: buildHeaders(headers),
        cache: "no-store"
      });

      return parseResponse<{ analytics: { totalBookings: number; totalRevenue: number; partnerCount: number; activeSessions: number; travelerCount: number } }>(response);
    }
  }
};
