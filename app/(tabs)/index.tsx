import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getCategories, useTodoStore } from "@/hooks/use-todo-store";

export default function CategoryScreen() {
  const { tasks } = useTodoStore();
  const categories = getCategories();
  const completedCount = tasks.filter((task) => task.done).length;

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Text style={styles.title}>提醒事項</Text>

            <View style={styles.heroCard}>
              <Text style={styles.heroLabel}>任務進度</Text>
              <Text style={styles.heroValue}>
                {completedCount} / {tasks.length}
              </Text>
              <Text style={styles.heroCaption}>
                用分類卡片快速檢視待辦，第二頁進入完整列表。
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const categoryTasks = tasks.filter(
            (task) => task.categoryId === item.id,
          );
          const doneCount = categoryTasks.filter((task) => task.done).length;

          return (
            <View style={styles.categoryCard}>
              <View
                style={[styles.categoryAccent, { backgroundColor: item.color }]}
              />
              <View
                style={[styles.categoryIcon, { backgroundColor: item.color }]}
              >
                <Text style={styles.categoryEmoji}>{item.emoji}</Text>
              </View>

              <View style={styles.categoryBody}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <Text style={styles.categoryMeta}>
                  {doneCount} 已完成 · {categoryTasks.length} 項待辦
                </Text>
              </View>

              <View style={styles.categoryCountPill}>
                <Text style={styles.categoryCountText}>
                  {categoryTasks.length}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  headerWrap: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  kicker: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8E8E93",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 4,
    fontSize: 36,
    fontWeight: "800",
    color: "#111827",
  },
  heroCard: {
    marginTop: 16,
    borderRadius: 28,
    padding: 18,
    backgroundColor: "#111827",
  },
  heroLabel: {
    color: "#9CA3AF",
    fontSize: 13,
    fontWeight: "600",
  },
  heroValue: {
    marginTop: 8,
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  heroCaption: {
    marginTop: 8,
    color: "#D1D5DB",
    fontSize: 14,
    lineHeight: 20,
  },
  listContent: {
    paddingBottom: 24,
  },
  categoryCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  categoryAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryBody: {
    flex: 1,
    marginLeft: 14,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  categoryMeta: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  categoryCountPill: {
    minWidth: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryCountText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
  },
});
