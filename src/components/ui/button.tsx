import * as React from 'react'
import { Slot } from 'radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/** Botão shadcn adaptado: pílula, alvo mínimo de 44 px. */
const buttonVariants = cva(
  'inline-flex min-h-toque shrink-0 items-center justify-center gap-2 rounded-full text-[15px] font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-acc text-on-acc hover:brightness-110 active:brightness-95',
        suave: 'bg-soft text-acc hover:brightness-95',
        contorno: 'border border-line bg-surf text-ink hover:bg-soft',
        fantasma: 'text-ink hover:bg-soft',
        aviso: 'bg-warn text-white hover:brightness-110',
      },
      size: {
        default: 'px-5',
        sm: 'px-4 text-sm',
        lg: 'px-6 text-base',
        icon: 'min-w-toque',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants }
