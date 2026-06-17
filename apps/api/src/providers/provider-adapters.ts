export interface AgeVerificationProvider {
  name: string;
  productionEnabled: false;
  verifyAdult(input: { birthdate?: string }): Promise<{
    passed: boolean;
    minimumAge: 19;
    providerRef: string;
  }>;
}

export interface PaymentProvider {
  name: string;
  productionEnabled: false;
  createCoinTopUp(input: {
    userId: string;
    amountCoin: number;
    idempotencyKey: string;
  }): Promise<{ providerPaymentId: string; status: "sandbox_only" }>;
}

export interface PayoutProvider {
  name: string;
  productionEnabled: false;
  requestPayout(input: {
    userId: string;
    amountCoin: number;
    idempotencyKey: string;
  }): Promise<{ providerPayoutId: string; status: "pending_review" }>;
}

export interface CallProvider {
  name: string;
  productionEnabled: false;
  createRoom(input: { roomId: string }): Promise<{
    providerRoomId: string;
    status: "mock_disabled";
  }>;
}

export const mockAgeVerificationProvider: AgeVerificationProvider = {
  name: "mock_age_verification",
  productionEnabled: false,
  async verifyAdult() {
    return {
      passed: true,
      minimumAge: 19,
      providerRef: "mock_age_verification_passed",
    };
  },
};

export const mockPaymentProvider: PaymentProvider = {
  name: "mock_payment_provider",
  productionEnabled: false,
  async createCoinTopUp(input) {
    return {
      providerPaymentId: `mock_payment:${input.idempotencyKey}`,
      status: "sandbox_only",
    };
  },
};

export const mockPayoutProvider: PayoutProvider = {
  name: "mock_payout_provider",
  productionEnabled: false,
  async requestPayout(input) {
    return {
      providerPayoutId: `mock_payout:${input.idempotencyKey}`,
      status: "pending_review",
    };
  },
};

export const mockCallProvider: CallProvider = {
  name: "mock_call_provider",
  productionEnabled: false,
  async createRoom(input) {
    return {
      providerRoomId: `mock_call:${input.roomId}`,
      status: "mock_disabled",
    };
  },
};
