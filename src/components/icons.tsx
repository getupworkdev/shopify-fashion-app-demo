import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { color } from '@/theme';

type P = { size?: number; color?: string; filled?: boolean };

const stroke = (c?: string) => ({ stroke: c ?? color.ink, strokeWidth: 1.4, fill: 'none' as const });

export const BagIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 8h14l-1 13H6L5 8z" {...stroke(c)} />
    <Path d="M9 8V6a3 3 0 0 1 6 0v2" {...stroke(c)} />
  </Svg>
);

export const HeartIcon = ({ size = 22, color: c, filled }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"
      stroke={c ?? color.ink}
      strokeWidth={1.4}
      fill={filled ? c ?? color.ink : 'none'}
    />
  </Svg>
);

export const HomeIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 11l9-7 9 7v9H3z" {...stroke(c)} />
  </Svg>
);

export const GridIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="4" width="7" height="7" {...stroke(c)} />
    <Rect x="13" y="4" width="7" height="7" {...stroke(c)} />
    <Rect x="4" y="13" width="7" height="7" {...stroke(c)} />
    <Rect x="13" y="13" width="7" height="7" {...stroke(c)} />
  </Svg>
);

export const SearchIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="11" cy="11" r="6" {...stroke(c)} />
    <Path d="M16 16l4 4" {...stroke(c)} />
  </Svg>
);

export const BackIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M15 5l-7 7 7 7" {...stroke(c)} />
  </Svg>
);

export const CloseIcon = ({ size = 20, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 5l14 14M19 5L5 19" {...stroke(c)} />
  </Svg>
);

export const FilterIcon = ({ size = 14, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 6h16M7 12h10M10 18h4" {...stroke(c)} />
  </Svg>
);

export const LockIcon = ({ size = 14, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="5" y="11" width="14" height="10" {...stroke(c)} />
    <Path d="M8 11V8a4 4 0 0 1 8 0v3" {...stroke(c)} />
  </Svg>
);

export const PersonIcon = ({ size = 22, color: c }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="8" r="4" {...stroke(c)} />
    <Path d="M4 21c1-4 4-6 8-6s7 2 8 6" {...stroke(c)} />
  </Svg>
);
