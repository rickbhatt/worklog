import { Icon } from "@/components/ui/icon";
import { HardPressable, PressableScale } from "@/components/ui/pressable";
import { hardShadow } from "@/theme/tokens";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import {
  ChartColumn,
  History,
  LayoutGrid,
  Plus,
  type LucideIcon,
} from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: "History", icon: History },
  insights: { label: "Insights", icon: ChartColumn },
  manage: { label: "Manage", icon: LayoutGrid },
};

export const TAB_BAR_HEIGHT = 68;

/** Distance of the floating bar from the bottom of the screen. */
export const useTabBarBottom = () => Math.max(useSafeAreaInsets().bottom, 24);

/** Space content should leave at the bottom so the floating bar doesn't cover it. */
export const useTabBarClearance = () => TAB_BAR_HEIGHT + useTabBarBottom() + 24;

/**
 * Floating tab bar with the "+" button beside it, 20px from the sides and 24px
 * above the bottom (or the safe area). The active tab is a pale yellow pill
 * with icon and label; the others are icons.
 */
const TabBar = ({
  state,
  descriptors,
  navigation,
  onCreate,
}: BottomTabBarProps & {
  /** "+" isn't a tab: it opens a separate screen. */
  onCreate: () => void;
}) => {
  const bottom = useTabBarBottom();

  return (
    <>
      <View
        accessibilityRole="tablist"
        className="absolute left-5 right-[102px] h-[68px] flex-row items-center justify-between rounded-[22px] border-2 border-ink bg-surface px-3"
        style={{ bottom, boxShadow: hardShadow("primary") }}
      >
        {state.routes.map((route, index) => {
          const config = TABS[route.name];
          if (!config) return null;

          const { options } = descriptors[route.key];
          const focused = state.index === index;

          const onPress = () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: "tabLongPress", target: route.key });
          };

          return (
            <PressableScale
              // remount on focus: the two states have different borders
              key={`${route.key}-${focused}`}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={
                options.tabBarAccessibilityLabel ?? config.label
              }
              testID={options.tabBarButtonTestID}
              className={
                focused
                  ? "h-[46px] flex-row items-center gap-2 rounded-[14px] border-[1.5px] border-ink bg-accent-soft px-3.5"
                  : "h-12 w-12 items-center justify-center"
              }
            >
              <Icon
                as={config.icon}
                size={focused ? 20 : 22}
                strokeWidth={focused ? 2.2 : 2}
                className={focused ? "text-foreground" : "text-muted"}
              />
              {focused && (
                <Text
                  numberOfLines={1}
                  textBreakStrategy="simple"
                  className="font-manrope-extrabold text-sm text-foreground"
                >
                  {config.label}
                </Text>
              )}
            </PressableScale>
          );
        })}
      </View>

      <HardPressable
        level="primary"
        radius={22}
        containerClassName="absolute right-5"
        containerStyle={{ bottom }}
        className="h-[68px] w-[68px] items-center justify-center border-[2.5px] border-ink bg-accent"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        afterPress={onCreate}
        accessibilityLabel="New log"
      >
        <Icon
          as={Plus}
          size={28}
          strokeWidth={2.8}
          className="text-foreground"
        />
      </HardPressable>
    </>
  );
};

export default TabBar;
