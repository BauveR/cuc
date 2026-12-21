import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { SplitBlock } from './SplitBlock'

const { media } = getContent()

describe('<SplitBlock />', () => {
  it('coloca el texto en 6 columnas y la imagen en las otras 6', async () => {
    const { container } = renderWithProviders(
      <SplitBlock image={{ id: 'team', alt: media.team }}>
        <p>Texto</p>
      </SplitBlock>,
    )
    expect(screen.getByText('Texto').closest('.md\\:col-span-6')).not.toBeNull()
    expect(screen.getByRole('img', { name: media.team }).closest('.md\\:col-span-6')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })
})
