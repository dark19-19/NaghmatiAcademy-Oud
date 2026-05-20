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
      iconName = 'book';
      break;

    default:
      iconName = 'ellipse';
  }

  return (
    <Ionicons
      name={iconName}
      size={size}
      color={color}
    />
  );
}