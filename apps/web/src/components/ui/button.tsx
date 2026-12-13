import { Button as Primitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full font-bold focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        default: 'px-5',
        icon: 'min-w-11',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Button({
  variant,
  className,
  ...props
}: Omit<Primitive.Props, 'className'> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <Primitive
      data-slot="button"
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}
