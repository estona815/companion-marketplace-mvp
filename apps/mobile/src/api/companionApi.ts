import {
  mockBookings,
  mockChatRooms,
  mockHosts,
  mockLedgerEvents,
  mockWallet,
  type BookingMock,
  type ChatRoomMock,
  type HostCard,
  type LedgerEventMock,
  type WalletSnapshot,
} from "@companion/shared";

export type ApiSource = "api" | "mock";

export interface MobileSnapshot {
  hosts: HostCard[];
  wallet: WalletSnapshot;
  bookings: BookingMock[];
  chatRooms: ChatRoomMock[];
  ledger: LedgerEventMock[];
}

const fallbackSnapshot: MobileSnapshot = {
  hosts: mockHosts,
  wallet: mockWallet,
  bookings: mockBookings,
  chatRooms: mockChatRooms,
  ledger: mockLedgerEvents,
};

function getApiBaseUrl() {
  const env = (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env;

  return env?.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
}

async function fetchJson<T>(baseUrl: string, path: string, fallback: T) {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    return fallback;
  }
  return (await response.json()) as T;
}

export async function loadMobileSnapshot(): Promise<{
  source: ApiSource;
  snapshot: MobileSnapshot;
}> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return { source: "mock", snapshot: fallbackSnapshot };
  }

  const [hosts, wallet, bookings, chatRooms, ledger] = await Promise.all([
    fetchJson<{ data: HostCard[] }>(baseUrl, "/profiles/discover", {
      data: mockHosts,
    }),
    fetchJson<WalletSnapshot>(baseUrl, "/wallet", mockWallet),
    fetchJson<{ data: BookingMock[] }>(baseUrl, "/bookings", {
      data: mockBookings,
    }),
    fetchJson<{ data: ChatRoomMock[] }>(baseUrl, "/chat/rooms", {
      data: mockChatRooms,
    }),
    fetchJson<{ data: LedgerEventMock[] }>(baseUrl, "/ledger", {
      data: mockLedgerEvents,
    }),
  ]);

  return {
    source: "api",
    snapshot: {
      hosts: hosts.data.length > 0 ? hosts.data : mockHosts,
      wallet,
      bookings: bookings.data.length > 0 ? bookings.data : mockBookings,
      chatRooms: chatRooms.data.length > 0 ? chatRooms.data : mockChatRooms,
      ledger: ledger.data.length > 0 ? ledger.data : mockLedgerEvents,
    },
  };
}

export { fallbackSnapshot };
