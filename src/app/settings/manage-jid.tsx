import LoadingScreen from "@/components/loading-screen";
import AlertDialogBox from "@/components/alert-dialogbox";
import ScreenHeader from "@/components/screen-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FlatList } from "@/components/ui/gesture-scroll";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { SectionCaption } from "@/components/ui/list-group";
import { Screen } from "@/components/ui/screen";
import { Text } from "@/components/ui/text";
import {
  addJournalId,
  deleteJournalId,
  DuplicateJournalIdError,
  renameJournalId,
} from "@/db/mutations/journal.mutations";
import { getJournalIdsWithLogCount } from "@/db/queries/journal.queries";
import { useDb } from "@/hooks/useDb";
import { useLiveData } from "@/hooks/useLiveData";
import { cn } from "@/lib/utils";
import { Pencil, Plus, Trash2, X } from "lucide-react-native";
import React, { useState } from "react";
import { Text as RNText, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { snackbar } from "@/lib/snackbar";

const JOURNAL_ID_MAX_LENGTH = 4;

const ManageJid = () => {
  const db = useDb();
  const { bottom } = useSafeAreaInsets();

  const { data, isLoading } = useLiveData(getJournalIdsWithLogCount(db));

  const [text, setText] = useState("");
  // The Journal ID being renamed; null while adding.
  const [editing, setEditing] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);

  const resetForm = () => {
    setText("");
    setEditing(null);
  };

  const handleSubmit = async () => {
    if (!text.trim()) {
      snackbar.error("Please enter a journal ID");
      return;
    }
    try {
      if (editing) {
        const id = await renameJournalId(db, editing, text);
        snackbar.success(
          id === editing ? "No changes" : `Renamed ${editing} to ${id}`,
        );
      } else {
        const id = await addJournalId(db, text);
        snackbar.success(`Added ${id}`);
      }
      resetForm();
    } catch (error) {
      if (error instanceof DuplicateJournalIdError) {
        snackbar.error(error.message);
        return;
      }
      console.error("Failed to save journal ID", error);
      snackbar.error("Failed to save journal ID");
    }
  };

  const handleDelete = async (journalId: string) => {
    try {
      await deleteJournalId(db, journalId);
      if (editing === journalId) resetForm();
      snackbar.success(`Deleted ${journalId}`);
    } catch (error) {
      console.error("Failed to delete journal ID", error);
      snackbar.error("Failed to delete journal ID");
    }
  };

  const deleting = data.find((d) => d.journalId === toDelete);

  return (
    <>
      <Screen
        header={<ScreenHeader title="Manage JID" backButtonVisible />}
      >
        <FlatList
          keyExtractor={(item) => item.journalId}
          data={data}
          className="flex-1"
          contentContainerClassName="gap-[11px] px-5 pt-2"
          contentContainerStyle={{ paddingBottom: bottom + 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="gap-5">
              <View className="gap-[9px]">
                <SectionCaption>
                  {editing ? `Rename ${editing}` : "Add journal ID"}
                </SectionCaption>
                <View className="flex-row gap-2.5 pr-[3px]">
                  <Input
                    value={text}
                    onChangeText={(t) => setText(t.toUpperCase())}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={JOURNAL_ID_MAX_LENGTH}
                    placeholder="NPP2, MDR2…"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    containerClassName="flex-1"
                  />
                  {editing && (
                    <IconButton
                      icon={X}
                      size="iconField"
                      label="Cancel rename"
                      onPress={resetForm}
                    />
                  )}
                  <Button size="field" onPress={handleSubmit}>
                    {!editing && (
                      <Icon
                        as={Plus}
                        size={19}
                        strokeWidth={2.2}
                        className="text-foreground"
                      />
                    )}
                    <Text>{editing ? "Update" : "Add"}</Text>
                  </Button>
                </View>
                <RNText className="caption px-1 leading-[19px]">
                  These are the suggestions shown when you type a Journal ID.
                  Renaming or deleting one doesn&apos;t change your logs.
                </RNText>
              </View>
              {data.length > 0 && (
                <SectionCaption>Saved · {data.length}</SectionCaption>
              )}
            </View>
          }
          renderItem={({ item }) => {
            const isEditing = editing === item.journalId;
            return (
              <Card
                className={cn(
                  "flex-row items-center gap-2.5 py-[11px] pl-4 pr-3",
                  isEditing && "border-[2.5px] bg-accent-soft",
                )}
              >
                <View className="min-w-0 flex-1">
                  <RNText className="font-manrope-extrabold text-[17px] text-foreground">
                    {item.journalId}
                  </RNText>
                  <RNText className="caption">
                    {item.logCount === 0
                      ? "Not used in any log"
                      : `${item.logCount} ${item.logCount === 1 ? "log" : "logs"}`}
                  </RNText>
                </View>
                <IconButton
                  icon={Pencil}
                  label={`Rename ${item.journalId}`}
                  onPress={() => {
                    setEditing(item.journalId);
                    setText(item.journalId);
                  }}
                />
                <IconButton
                  icon={Trash2}
                  tone="delete"
                  label={`Delete ${item.journalId}`}
                  onPress={() => setToDelete(item.journalId)}
                />
              </Card>
            );
          }}
          ListEmptyComponent={
            isLoading ? (
              <View className="pt-16">
                <LoadingScreen />
              </View>
            ) : (
              <View className="items-center gap-1 pt-16">
                <RNText className="section-title">No journal IDs yet</RNText>
                <RNText className="note text-center">
                  They&apos;re saved when you log a file, or add one above
                </RNText>
              </View>
            )
          }
        />
      </Screen>

      <AlertDialogBox
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Delete ${toDelete}?`}
        description={
          deleting && deleting.logCount > 0
            ? `It won't be suggested anymore. The ${deleting.logCount} ${
                deleting.logCount === 1 ? "log" : "logs"
              } using it stay as they are, and it's saved again if you log or edit a file with it.`
            : "It won't be suggested anymore."
        }
        actionText="Delete"
        destructive
        onAction={() => toDelete && handleDelete(toDelete)}
      />
    </>
  );
};

export default ManageJid;
