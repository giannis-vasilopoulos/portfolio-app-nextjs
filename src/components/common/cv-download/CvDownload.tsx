import type { ComponentProps, JSX } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'cn';

type CvDownloadProps = Readonly<
  Pick<ComponentProps<'a'>, 'aria-label' | 'children' | 'className'> &
    Pick<VariantProps<typeof buttonVariants>, 'size'>
>;

export const CvDownload = ({
  size,
  className,
  children = 'Download CV (PDF)',
  ...props
}: CvDownloadProps): JSX.Element => (
  <a
    href="/cv.pdf"
    download="Giannis-Vasilopoulos-CV.pdf"
    className={cn(buttonVariants({ variant: 'outline', size }), className)}
    {...props}
  >
    {children}
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v13M6 11l6 6 6-6M5 20h14" />
    </svg>
  </a>
);
