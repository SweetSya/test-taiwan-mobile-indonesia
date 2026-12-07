import { cva, type VariantProps } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'rounded-md bg-neutral-950 text-white hover:bg-neutral-800',
        outline:
          'rounded-md border border-neutral-300 bg-white text-neutral-950 hover:bg-neutral-100',
        secondary: 'rounded-md bg-neutral-100 text-neutral-900 hover:bg-neutral-200',
        ghost: 'rounded-md text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950',
        destructive: 'rounded-md bg-red-600 text-white hover:bg-red-700',
        pill: 'rounded-full bg-neutral-950 text-white hover:bg-neutral-800',
        'pill-outline':
          'rounded-full border border-neutral-300 bg-white text-neutral-950 hover:border-neutral-950 hover:bg-neutral-50',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        default: 'h-11 px-6',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10 rounded-full p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
