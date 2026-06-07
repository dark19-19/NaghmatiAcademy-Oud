import { Ionicons } from '@expo/vector-icons';

export function getTabBarIcon(
  routeName: string,
  color: string,
  size: number
) {
  let iconName: any;

  switch (routeName) {
    case 'إحصائيات':
      iconName = 'stats-chart';
      break;

    case 'الدروس':
      iconName = 'school';
      break;

    default:
      iconName = 'settings';
  }

  return (
    <Ionicons
      name={iconName}
      size={size}
      color={color}
    />
  );
}