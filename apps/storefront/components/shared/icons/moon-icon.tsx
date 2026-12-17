import { UiIconProps } from "./interfaces/ui-icon-props";
import { iconProps } from "./utils/icon-props";

export function MoonIcon({ className, ...props }: UiIconProps) {
  return (
    <svg
      {...iconProps(className)}
      {...props}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon="moon"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  );
}
