import React from 'react';

export interface ContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  padding?: 'sm' | 'md' | 'lg';
}

export function Container({
  children,
  maxWidth = 'xl',
  padding = 'md',
}: ContainerProps): JSX.Element {
  const maxWidthClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
  };

  const paddingClasses = {
    sm: 'px-2 py-2',
    md: 'px-4 py-4',
    lg: 'px-6 py-6',
  };

  const classes = `mx-auto ${maxWidthClasses[maxWidth]} ${paddingClasses[padding]} w-full`;

  return (
    <div className={classes}>
      {children}
    </div>
  );
}
