import { Icon } from "@/components/ui/icon";
import { HardPressable } from "@/components/ui/pressable";
import { Portal } from "@rn-primitives/portal";
import { CameraView } from "expo-camera";
import { ChevronLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ScannerFrame from "./scanner-frame";

interface QrScannerViewProps {
  visible: boolean;
  onClose: () => void;
  onScan: (data: string) => void;
}

const QrScannerView = ({ visible, onClose, onScan }: QrScannerViewProps) => {
  const { top } = useSafeAreaInsets();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (visible) {
      setScanned(false); // fresh scan session every time it opens
    }
  }, [visible]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    onScan(data);
  };
  if (!visible) return null;

  return (
    <Portal name="qr-scanner">
      <View className="absolute inset-0 bg-background">
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
        <ScannerFrame />
        <HardPressable
          level="bold"
          radius={15}
          containerClassName="absolute left-5"
          containerStyle={{ top: top + 16 }}
          className="h-12 w-12 items-center justify-center border-2 border-ink bg-surface"
          onPress={onClose}
          accessibilityLabel="Close scanner"
        >
          <Icon
            as={ChevronLeft}
            size={22}
            strokeWidth={2.4}
            className="text-foreground"
          />
        </HardPressable>
      </View>
    </Portal>
  );
};

export default QrScannerView;
