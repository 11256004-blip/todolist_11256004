import { useMemo, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    addTask,
    deleteTask,
    getCategories,
    toggleTask,
    updateTask,
    useTodoStore,
} from "@/hooks/use-todo-store";

const COLOR_OPTIONS = [
  "#FF6B6B",
  "#ff8400",
  "#FFB703",
  "#6BCB77",
  "#00C2A8",
  "#4D96FF",
  "#845EF7",
];

type DraftTask = {
  title: string;
  note: string;
  categoryId: ReturnType<typeof getCategories>[number]["id"];
  color: string;
};

function getCategoryColor(
  categoryId: DraftTask["categoryId"],
  categories: ReturnType<typeof getCategories>,
) {
  return (
    categories.find((category) => category.id === categoryId)?.color ??
    "#4D96FF"
  );
}

export default function TodoListScreen() {
  const { tasks } = useTodoStore();
  const categories = getCategories();
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | DraftTask["categoryId"]
  >("all");
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftTask>({
    title: "",
    note: "",
    categoryId: "personal",
    color: "#4D96FF",
  });

  const filteredTasks = useMemo(() => {
    if (selectedCategory === "all") {
      return tasks;
    }

    return tasks.filter((task) => task.categoryId === selectedCategory);
  }, [selectedCategory, tasks]);

  const completedCount = filteredTasks.filter((task) => task.done).length;

  const openCreateModal = () => {
    const categoryId =
      selectedCategory === "all" ? "personal" : selectedCategory;

    setEditingTaskId(null);
    setDraft({
      title: "",
      note: "",
      categoryId,
      color: getCategoryColor(categoryId, categories),
    });
    setModalVisible(true);
  };

  const openEditModal = (taskId: string) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) {
      return;
    }

    setEditingTaskId(task.id);
    setDraft({
      title: task.title,
      note: task.note,
      categoryId: task.categoryId,
      color: task.color,
    });
    setModalVisible(true);
  };

  const saveTask = () => {
    if (!draft.title.trim()) {
      Alert.alert("請輸入標題", "待辦事項需要一個名稱。");
      return;
    }

    if (editingTaskId) {
      updateTask(editingTaskId, {
        title: draft.title.trim(),
        note: draft.note.trim(),
        categoryId: draft.categoryId,
        color: draft.color,
      });
    } else {
      addTask({
        title: draft.title,
        note: draft.note,
        categoryId: draft.categoryId,
        color: draft.color,
      });
    }

    setModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Text style={styles.title}>提醒事項</Text>

            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>任務進度</Text>
              <Text style={styles.summaryValue}>
                {completedCount} / {filteredTasks.length}
              </Text>
            </View>

            <View style={styles.chipsRow}>
              <Pressable
                onPress={() => setSelectedCategory("all")}
                style={[
                  styles.chip,
                  selectedCategory === "all" && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedCategory === "all" && styles.chipTextActive,
                  ]}
                >
                  全部
                </Text>
              </Pressable>
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => setSelectedCategory(category.id)}
                  style={[
                    styles.chip,
                    selectedCategory === category.id && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedCategory === category.id && styles.chipTextActive,
                    ]}
                  >
                    {category.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>沒有待辦事項</Text>
            <Text style={styles.emptyText}>按右下角新增第一筆待辦。</Text>
          </View>
        }
        renderItem={({ item }) => {
          const category =
            categories.find((entry) => entry.id === item.categoryId) ??
            categories[0];

          return (
            <View style={styles.taskCard}>
              <View
                style={[styles.taskAccent, { backgroundColor: item.color }]}
              />

              <View style={styles.taskContent}>
                <View style={styles.taskTopRow}>
                  <View style={styles.taskTitleWrap}>
                    <Text
                      style={[
                        styles.taskTitle,
                        item.done && styles.taskTitleDone,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={styles.taskMeta}>
                      {category.emoji} {category.name}
                    </Text>
                  </View>

                  <Switch
                    value={item.done}
                    onValueChange={() => toggleTask(item.id)}
                    trackColor={{ false: "#D1D5DB", true: item.color }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {item.note ? (
                  <Text style={styles.taskNote}>{item.note}</Text>
                ) : null}

                <View style={styles.taskActions}>
                  <Pressable
                    onPress={() => openEditModal(item.id)}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionButtonText}>編輯</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => deleteTask(item.id)}
                    style={[styles.actionButton, styles.deleteButton]}
                  >
                    <Text
                      style={[styles.actionButtonText, styles.deleteButtonText]}
                    >
                      刪除
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
      />

      <Pressable style={styles.fab} onPress={openCreateModal}>
        <Text style={styles.fabText}>＋</Text>
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingTaskId ? "編輯待辦" : "新增待辦"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="標題"
              value={draft.title}
              onChangeText={(value) =>
                setDraft((current) => ({ ...current, title: value }))
              }
            />

            <TextInput
              style={[styles.input, styles.noteInput]}
              placeholder="備註"
              value={draft.note}
              onChangeText={(value) =>
                setDraft((current) => ({ ...current, note: value }))
              }
              multiline
            />

            <Text style={styles.sectionLabel}>分類</Text>
            <View style={styles.modalChips}>
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() =>
                    setDraft((current) => ({
                      ...current,
                      categoryId: category.id,
                      color: category.color,
                    }))
                  }
                  style={[
                    styles.modalChip,
                    draft.categoryId === category.id && styles.modalChipActive,
                    { borderColor: category.color },
                  ]}
                >
                  <Text style={styles.modalChipText}>
                    {category.emoji} {category.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionLabel}>顏色</Text>
            <View style={styles.colorRow}>
              {COLOR_OPTIONS.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setDraft((current) => ({ ...current, color }))}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    draft.color === color && styles.colorOptionActive,
                  ]}
                />
              ))}
            </View>

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </Pressable>

              <Pressable
                onPress={saveTask}
                style={[styles.modalButton, styles.saveButton]}
              >
                <Text style={styles.saveButtonText}>
                  {editingTaskId ? "儲存" : "新增"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 10,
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
  summaryCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 28,
    backgroundColor: "#111827",
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#9CA3AF",
  },
  summaryValue: {
    marginTop: 8,
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  summaryCaption: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#D1D5DB",
  },
  chipsRow: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  chipActive: {
    backgroundColor: "#111827",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  emptyState: {
    marginTop: 40,
    padding: 24,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  emptyText: {
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
    color: "#6B7280",
  },
  taskCard: {
    marginTop: 12,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    flexDirection: "row",
    shadowColor: "#0F172A",
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  taskAccent: {
    width: 7,
  },
  taskContent: {
    flex: 1,
    padding: 16,
  },
  taskTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  taskTitleWrap: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  taskTitleDone: {
    color: "#9CA3AF",
    textDecorationLine: "line-through",
  },
  taskMeta: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
  },
  taskNote: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: "#4B5563",
  },
  taskActions: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  actionButton: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#111827",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
  deleteButtonText: {
    color: "#B91C1C",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 28,
    lineHeight: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  modalCard: {
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#FFFFFF",
    paddingBottom: 28,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 14,
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: "#F3F4F6",
    fontSize: 16,
    color: "#111827",
  },
  noteInput: {
    marginTop: 10,
    minHeight: 88,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  sectionLabel: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: 13,
    fontWeight: "800",
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  modalChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modalChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: "#FFFFFF",
  },
  modalChipActive: {
    backgroundColor: "#EEF2FF",
  },
  modalChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  colorOption: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  colorOptionActive: {
    borderColor: "#111827",
    transform: [{ scale: 1.08 }],
  },
  modalActions: {
    marginTop: 18,
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#374151",
  },
  saveButton: {
    backgroundColor: "#111827",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});
