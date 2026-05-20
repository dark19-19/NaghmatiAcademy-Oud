import { Ionicons } from '@expo/vector-icons';

export function getTabBarIcon(
  routeName: string,
  color: string,
  size: number
) {
  let iconName: any;

  switch (routeName) {
    case 'الرئيسية':
      iconName = 'home';
      break;

    case 'الطلاب':
      iconName = 'people';
      break;

    case 'الدروس':
      iconName = 'school';
      break;

      case 'المدفوعات':
      iconName = 'wallet';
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