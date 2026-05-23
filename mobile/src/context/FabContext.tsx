import React, {
  createContext,
  useContext,
  useState,
} from 'react';

type FabContextType = {
  visible: boolean;

  onPress: () => void;

  setFab: (
    visible: boolean,
    onPress: () => void
  ) => void;
};

const FabContext =
  createContext<FabContextType>({
    visible: false,

    onPress: () => {},

    setFab: () => {},
  });

export function FabProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible,
    setVisible] =
      useState(false);

  const [onPress,
    setOnPress] =
      useState(() => () => {});

  function setFab(
    fabVisible: boolean,
    fabOnPress: () => void
  ) {
    setVisible(fabVisible);

    setOnPress(() => fabOnPress);
  }

  return (
    <FabContext.Provider
      value={{
        visible,

        onPress,

        setFab,
      }}
    >
      {children}
    </FabContext.Provider>
  );
}

export function useFab() {
  return useContext(FabContext);
}