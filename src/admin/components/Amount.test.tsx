import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { money } from '@/test/money'
import { Amount } from './Amount'

describe('Amount', () => {
  it('pinta la moneda aparte (más pequeña) sin cambiar el texto completo', () => {
    render(<Amount amount={43620.64} market="mx" className="serif" />)
    const amount = screen.getByText(money('43.620,64 MXN'))
    expect(amount).toHaveClass('money', 'figure', 'serif')
    expect(amount.querySelector('.money-unit')).toHaveTextContent('MXN')
  })

  it('usa el símbolo del mercado', () => {
    render(<Amount amount={1308} market="es" />)
    expect(screen.getByText(money('1.308 €'))).toBeInTheDocument()
  })
})
