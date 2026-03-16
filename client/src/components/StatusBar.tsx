interface StatusBarProps {
  message: string
  variant?: 'default' | 'win' | 'lose' | 'draw' | 'waiting'
}

export function StatusBar({ message, variant = 'default' }: StatusBarProps) {
  const color =
    variant === 'win'     ? 'text-accent' :
    variant === 'lose'    ? 'text-accent2' :
    variant === 'draw'    ? 'text-gray-400' :
    variant === 'waiting' ? 'text-yellow-400' :
    'text-gray-200'

  return (
    <p className={`text-center text-lg font-semibold min-h-[1.75rem] ${color}`}>
      {message}
    </p>
  )
}
