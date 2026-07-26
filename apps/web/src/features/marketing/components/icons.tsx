import type { SVGProps } from 'react';

/** Restrained single-weight line icons — no icon library dependency. */
function Icon({ children, ...props }: SVGProps<SVGSVGElement> & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M4 8 L12 4 L20 8 L20 18 L12 22 L4 18 Z" />
      <path d="M4 8 L12 12 L20 8" />
      <path d="M12 12 L12 22" />
    </Icon>
  );
}

export function OrderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M6 4h9l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
      <path d="M9 10h6M9 14h6M9 18h3" />
    </Icon>
  );
}

export function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="4" y="5" width="16" height="15" rx="1.5" />
      <path d="M4 9.5h16M8 3v3.5M16 3v3.5" />
      <path d="M14.5 14.5h3v3h-3z" />
    </Icon>
  );
}

export function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 14 6 10Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </Icon>
  );
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M5 12.5 9.5 17 19 7" />
    </Icon>
  );
}

export function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M6 9l6 6 6-6" />
    </Icon>
  );
}

export function MessengerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M12 3C6.9 3 3 6.6 3 11.3c0 2.6 1.3 5 3.4 6.5V21l3-1.6c.8.2 1.7.4 2.6.4 5.1 0 9-3.6 9-8.3S17.1 3 12 3Z" />
      <path d="m7.5 12.8 3-3.2 2.4 2 3.6-3.2-3.1 3.9-2.4-2-3.5 2.5Z" />
    </Icon>
  );
}

export function ViberIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M12 4c-4.4 0-7.5 2.8-7.5 7 0 3 1.6 5.3 4.2 6.4l-.4 2.9 3.3-2c.1 0 .3 0 .4 0 4.4 0 7.5-2.8 7.5-7.3S16.4 4 12 4Z" />
      <path d="M9 10.5c0 2.5 1.8 4.2 4 4.2M9 10c-.3-2.7 1.3-4 3.7-4" />
    </Icon>
  );
}

export function SmsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M4 5.5h16v10H9l-4 3.5v-3.5H4Z" />
      <path d="M8 10h8M8 13h5" />
    </Icon>
  );
}

export function PhoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M6 3h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C11 17 6 12.5 5 6.5A1.5 1.5 0 0 1 6 3Z" />
    </Icon>
  );
}

export function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M13.5 21v-6.5h2l.3-2.6h-2.3V10c0-.8.2-1.3 1.3-1.3h1.2V6.4c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.9H9v2.6h2v6.9" />
    </Icon>
  );
}

export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" stroke="none" />
    </Icon>
  );
}
