import { mockHosts } from "@companion/shared";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  Filter,
  Heart,
  ShieldAlert,
  Sparkles,
  Wallet,
  X
} from "lucide-react-native";
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const host = mockHosts[0];

export function TrustSwipeHome() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.eyebrow}>Companion MVP</Text>
          <Text style={styles.title}>공개장소 동행 찾기</Text>
        </View>
        <View style={styles.iconRow}>
          <Pressable accessibilityLabel="wallet" style={styles.iconButton}>
            <Wallet size={20} color="#111827" />
          </Pressable>
          <Pressable accessibilityLabel="notifications" style={styles.iconButton}>
            <Bell size={20} color="#111827" />
          </Pressable>
        </View>
      </View>

      <View style={styles.walletStrip}>
        <View>
          <Text style={styles.stripLabel}>사용 가능 코인</Text>
          <Text style={styles.stripValue}>620코인</Text>
        </View>
        <Pressable style={styles.filterButton}>
          <Filter size={18} color="#0F766E" />
          <Text style={styles.filterText}>필터</Text>
        </Pressable>
      </View>

      <ImageBackground source={{ uri: host.photoUrl }} imageStyle={styles.cardImage} style={styles.card}>
        <View style={styles.cardOverlay} />
        <View style={styles.badgeRow}>
          {host.safetyBadges.map((badge) => (
            <View key={badge} style={styles.badge}>
              <CheckCircle2 size={13} color="#0F766E" />
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.hostName}>{host.nickname}</Text>
          <Text style={styles.hostMeta}>
            {host.city} · {host.rating.toFixed(1)}점 · 후기 {host.reviewCount}개
          </Text>
          <View style={styles.tagRow}>
            {host.tags.map((tag) => (
              <Text key={tag} style={styles.tag}>
                {tag}
              </Text>
            ))}
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{host.hourlyRateCoin}코인 / 시간</Text>
            <Text style={styles.priceSub}>최소 3시간 · 에스크로 보호</Text>
          </View>
        </View>
      </ImageBackground>

      <View style={styles.actionRow}>
        <Pressable style={[styles.roundAction, styles.passAction]}>
          <X size={28} color="#475569" />
        </Pressable>
        <Pressable style={[styles.roundAction, styles.safeAction]}>
          <ShieldAlert size={26} color="#0F766E" />
        </Pressable>
        <Pressable style={[styles.roundAction, styles.likeAction]}>
          <Heart size={28} color="#E11D48" />
        </Pressable>
      </View>

      <View style={styles.safetyPanel}>
        <View style={styles.safetyIcon}>
          <Sparkles size={18} color="#2563EB" />
        </View>
        <View style={styles.safetyCopy}>
          <Text style={styles.safetyTitle}>공개장소 전용 예약</Text>
          <Text style={styles.safetyText}>
            연락처 교환, 외부 결제, 사적 공간 제안은 자동 차단됩니다.
          </Text>
        </View>
        <CalendarCheck size={20} color="#334155" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 18,
    paddingBottom: 28,
    backgroundColor: "#F7FAFC"
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  eyebrow: {
    color: "#0F766E",
    fontSize: 12,
    fontWeight: "700"
  },
  title: {
    color: "#111827",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 3
  },
  iconRow: {
    flexDirection: "row",
    gap: 8
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  walletStrip: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14
  },
  stripLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700"
  },
  stripValue: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 3
  },
  filterButton: {
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  filterText: {
    color: "#0F766E",
    fontSize: 14,
    fontWeight: "800"
  },
  card: {
    borderRadius: 8,
    height: 482,
    justifyContent: "space-between",
    overflow: "hidden",
    padding: 16
  },
  cardImage: {
    borderRadius: 8
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.24)"
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7
  },
  badge: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 8,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6
  },
  badgeText: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "800"
  },
  cardContent: {
    gap: 10
  },
  hostName: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900"
  },
  hostMeta: {
    color: "#E2E8F0",
    fontSize: 14,
    fontWeight: "700"
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 8,
    color: "#111827",
    fontSize: 12,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 6
  },
  priceRow: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 8,
    padding: 12
  },
  price: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "900"
  },
  priceSub: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 16
  },
  roundAction: {
    alignItems: "center",
    borderRadius: 999,
    height: 62,
    justifyContent: "center",
    width: 62
  },
  passAction: {
    backgroundColor: "#F1F5F9"
  },
  safeAction: {
    backgroundColor: "#CCFBF1",
    height: 54,
    width: 54
  },
  likeAction: {
    backgroundColor: "#FFE4E6"
  },
  safetyPanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DDE7F0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    padding: 14
  },
  safetyIcon: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 8,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  safetyCopy: {
    flex: 1
  },
  safetyTitle: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "900"
  },
  safetyText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
    marginTop: 2
  }
});

