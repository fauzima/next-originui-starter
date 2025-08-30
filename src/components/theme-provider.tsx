"use client";

import { ThemeProvider as Provider } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <>{children}</>;

  return (
    <Provider attribute="class" defaultTheme="system" disableTransitionOnChange enableSystem>
      {children}
    </Provider>
  );
}
