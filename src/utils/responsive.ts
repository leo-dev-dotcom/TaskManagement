import { Dimensions, PixelRatio } from 'react-native';

const guidelineBaseWidth = 393;
const guidelineBaseHeight = 852;
const MIN_SCALE_FACTOR = 0.85;
const MAX_SCALE_FACTOR = 1.2;

type DeviceSize = {
  width: number;
  height: number;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const getDeviceSize = (deviceSize: DeviceSize = Dimensions.get('window')) => {
  const { width, height } = deviceSize;

  return {
    width: Math.min(width, height),
    height: Math.max(width, height),
  };
};

const getScaleFactors = (deviceSize?: DeviceSize) => {
  const { width, height } = getDeviceSize(deviceSize);
  const widthScale = width / guidelineBaseWidth;
  const heightScale = height / guidelineBaseHeight;
  const safeScale = clamp(
    Math.min(widthScale, heightScale),
    MIN_SCALE_FACTOR,
    MAX_SCALE_FACTOR,
  );

  return {
    widthScale,
    heightScale,
    safeScale,
  };
};

const normalize = (size: number, deviceSize?: DeviceSize): number => {
  const { safeScale } = getScaleFactors(deviceSize);
  const scaledSize = size * safeScale;

  return Math.round(PixelRatio.roundToNearestPixel(scaledSize));
};

const horizontalScale = (size: number, deviceSize?: DeviceSize): number => {
  const { widthScale } = getScaleFactors(deviceSize);
  return size * widthScale;
};

const verticalScale = (size: number, deviceSize?: DeviceSize): number => {
  const { heightScale } = getScaleFactors(deviceSize);
  return size * heightScale;
};

const moderateScale = (
  size: number,
  factor: number = 0.5,
  deviceSize?: DeviceSize,
): number => {
  const { safeScale } = getScaleFactors(deviceSize);
  return size + (size * safeScale - size) * factor;
};

export { horizontalScale, moderateScale, normalize, verticalScale };
