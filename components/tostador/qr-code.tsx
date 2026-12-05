import { useMemo } from "react";
import { Text, View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import QRCode from "qrcode";
import { C } from "./ui";

export function QRCodeView({ value, size = 112 }: { value: string; size?: number }) {
  const matrix = useMemo(() => QRCode.create(value, { errorCorrectionLevel: "M" }), [value]);
  const moduleCount = matrix.modules.size;
  const matrixData = matrix.modules.data;
  const viewSize = moduleCount + 8;
  return <View style={{ backgroundColor: "#FFFFFF", padding: 7, borderRadius: 10, alignItems: "center", justifyContent: "center" }}>
    <Svg width={size} height={size} viewBox={`0 0 ${viewSize} ${viewSize}`} accessibilityLabel={`Código QR ${value}`}>
      <Rect x={0} y={0} width={viewSize} height={viewSize} fill="#FFFFFF" />
      {Array.from(matrixData, (dark, index) => dark ? <Rect key={index} x={(index % moduleCount) + 4} y={Math.floor(index / moduleCount) + 4} width={1} height={1} fill={C.green} /> : null)}
    </Svg>
    <Text selectable style={{ color: C.muted, fontSize: 9, marginTop: 4 }}>{value}</Text>
  </View>;
}
